"use client";

import { X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Rating, type Grade } from "ts-fsrs";
import { withHanzi } from "@/components/Hanzi";
import { Sheet } from "@/components/Sheet";
import { SpeechButton } from "@/components/SpeechButton";
import { StrokePad } from "@/components/StrokePad";
import { pinyinChoices } from "@/lib/assemble";
import { getLearnable } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { queueOptions } from "@/lib/practice-options";
import { practiceQueue, wordSession } from "@/lib/practice-queue";
import { shuffle } from "@/lib/shuffle";
import { practiceRating, writingRating, type SavedCard } from "@/lib/srs";
import { assignIfOffline } from "@/lib/warm-shell";

export default function SessionPage() {
  return (
    <Suspense fallback={<p className="p-6">…</p>}>
      <Session />
    </Suspense>
  );
}

function Session() {
  const { ready } = useProgress();
  const t = useT();
  if (!ready) return <p className="p-6">{t("loading")}</p>;
  return <Deck />;
}

/** After checking: the grade the app suggests, and the grades the learner may pick instead. */
type Feedback = { ok: boolean; suggested: Grade; choices: Grade[]; note?: string };

const GRADE_KEY: Record<Grade, string> = {
  [Rating.Again]: "grade.again",
  [Rating.Hard]: "grade.hard",
  [Rating.Good]: "grade.good",
  [Rating.Easy]: "grade.easy",
};

function Deck() {
  const params = useSearchParams();
  const only = params.get("item");
  const { cards, answerCard, locale, pinyin, seen, seenItems, xp, practice } = useProgress();
  const t = useT();
  const router = useRouter();
  const [sessionId] = useState(() => crypto.randomUUID());
  const [xpStart] = useState(xp);
  const [options] = useState(() => queueOptions(practice));
  const [deck] = useState(() => (only && seen.has(only) ? wordSession(cards, only, options) : only ? [] : practiceQueue(cards, seenItems, new Date(), options)));
  useEffect(() => {
    if (only && !seen.has(only)) router.replace("/practice");
  }, [only, seen, router]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [renderedAt] = useState(() => Date.now());
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);
  const [remembered, setRemembered] = useState(0);
  const [missed, setMissed] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const card = deck[index];

  if (only && !seen.has(only)) return <p className="p-6">{t("loading")}</p>;

  const leave = () => {
    if (!assignIfOffline("/practice")) router.push("/practice");
  };

  if (deck.length === 0) {
    return (
      <main className="px-6 py-16">
        <h1 className="text-3xl font-bold">{t("practice.none")}</h1>
        <p className="mt-2 text-base text-[#57534E]">{seen.size ? t("practice.noneBody") : t("practice.noWords")}</p>
        <button type="button" className="btn-primary mt-8" onClick={leave}>{t("talk.done")}</button>
      </main>
    );
  }

  if (!card) {
    const stillDue = practiceQueue(cards, seenItems, new Date(), options).length;
    const nextTime = cards
      .map((saved) => new Date(saved.due).getTime())
      .filter((time) => time > renderedAt)
      .sort((a, b) => a - b)[0];
    const when = nextTime ? new Date(nextTime).toLocaleDateString(locale === "es" ? "es" : "en", { month: "short", day: "numeric" }) : "";
    return (
      <main className="px-6 py-16">
        <h1 className="text-3xl font-bold">{t("practice.done")}</h1>
        <p className="mt-2">{t("practice.remembered", { count: remembered })}</p>
        <p className="mt-1 text-[#57534E]">{t("practice.missed", { count: missed })}</p>
        <p className="mt-2 text-[#C48A16]">{t("lesson.xp", { count: Math.max(0, xp - xpStart) })}</p>
        {stillDue === 0 && when ? <p className="mt-4 font-semibold">{t("practice.nextDue", { when })}</p> : null}
        <button className="btn-primary mt-8" onClick={leave}>{t("talk.done")}</button>
      </main>
    );
  }

  const item = getLearnable(card.itemId);
  const classic = practice.answerMode === "classic" && card.cardType !== "write";
  const choices = classic || card.cardType === "write" ? [] : optionsFor(card, locale, seen);
  const correctValue = card.cardType === "pinyin" ? item?.pinyin ?? "" : card.itemId;
  const answer = item ? `${item.hanzi} · ${item.pinyin} · ${item.gloss[locale]}` : "";

  function settle(next: Feedback) {
    setFeedback(next);
  }

  function check() {
    if (!selected) return;
    const ok = selected === correctValue;
    const suggested = practiceRating(ok);
    settle({ ok, suggested, choices: ok ? [Rating.Hard, Rating.Good, Rating.Easy] : [Rating.Again] });
  }

  function wrote(ok: boolean, mistakes: number) {
    const suggested = writingRating(mistakes, !ok);
    const passed = suggested !== Rating.Again;
    settle({
      ok: passed,
      suggested,
      choices: passed ? [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] : [Rating.Again],
      note: ok ? t("write.mistakes", { count: mistakes }) : undefined,
    });
  }

  function commit(rating: Grade) {
    answerCard(card, rating, { id: crypto.randomUUID(), sessionId });
    if (rating === Rating.Again) setMissed((n) => n + 1);
    else setRemembered((n) => n + 1);
    setFeedback(null);
    setSelected(null);
    setRevealed(false);
    setIndex((n) => n + 1);
  }

  const done = index;
  const total = deck.length;
  return (
    <main className="flex min-h-full flex-col px-5 py-4">
      <div className="mb-5 flex items-center gap-3">
        <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#57534E]" aria-label={t("lesson.leave")} onClick={() => setLeaving(true)}>
          <X size={22} aria-hidden />
        </button>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#E7E0D6]">
          <div className="h-full bg-[#E25B45]" style={{ width: `${total ? Math.min(100, (done / total) * 100) : 0}%` }} />
        </div>
        <p className="text-sm font-semibold tabular-nums text-[#57534E]">{done}/{total}</p>
      </div>
      <p className="text-center text-sm font-semibold uppercase tracking-wide text-[#57534E]">{t(`card.${card.cardType}`)}</p>
      <Prompt card={card} pinyin={pinyin} locale={locale} />

      {card.cardType === "write" && item ? (
        <WriteCard key={`${card.itemId}:${index}`} hanzi={item.hanzi} disabled={!!feedback} onDone={wrote} />
      ) : null}

      {choices.length ? (
        <div className="choice-grid">
          {choices.map((option) => {
            const mark = !feedback ? null : option.value === correctValue ? "correct" : selected === option.value ? "wrong" : null;
            const border = mark === "correct" ? "border-[#1F8A70]" : mark === "wrong" ? "border-[#9F1239]" : selected === option.value ? "border-[#1C1917]" : "border-[#E7E0D6]";
            return (
              <button type="button" key={option.value} aria-pressed={selected === option.value} disabled={!!feedback} className={`select-ease min-h-12 rounded-xl border-2 bg-white px-4 text-left text-base font-semibold ${border}`} onClick={() => setSelected(option.value)}>
                {withHanzi(option.label)}
              </button>
            );
          })}
        </div>
      ) : null}

      {classic && revealed ? (
        <div className="mt-6 rounded-2xl bg-white p-4 text-center">
          <p className="font-[family-name:var(--font-hanzi)] text-[40px] leading-tight">{item?.hanzi}</p>
          <p className="mt-1 text-lg text-[#57534E]">{item?.pinyin}</p>
          <p className="mt-1 text-lg">{item?.gloss[locale]}</p>
        </div>
      ) : null}

      {feedback ? (
        <div className="mt-4" role="status" aria-live="polite">
          <p className={`text-lg font-semibold ${feedback.ok ? "text-[#1F8A70]" : "text-[#9F1239]"}`}>
            {feedback.ok ? t("lesson.correct") : t("lesson.wrong")} · {withHanzi(answer)}
          </p>
          {feedback.note ? <p className="mt-1 text-base text-[#57534E]">{feedback.note}</p> : null}
        </div>
      ) : null}

      <div className="mt-auto pt-6">
        {feedback ? (
          <GradeButtons choices={feedback.choices} suggested={feedback.suggested} label={(grade) => t(GRADE_KEY[grade])} onPick={commit} continueLabel={t("lesson.continue")} />
        ) : classic && revealed ? (
          <GradeButtons choices={[Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]} label={(grade) => t(GRADE_KEY[grade])} onPick={commit} continueLabel={t("lesson.continue")} />
        ) : classic ? (
          <button type="button" className="btn-primary w-full" onClick={() => setRevealed(true)}>{t("card.reveal")}</button>
        ) : card.cardType === "write" ? null : (
          <button type="button" className="btn-primary w-full" disabled={!selected} onClick={check}>{t("lesson.check")}</button>
        )}
      </div>
      {leaving ? (
        <Sheet title={t("practice.leaveTitle")} closeLabel={t("sheet.close")} onClose={() => setLeaving(false)}>
          <p className="text-base text-[#57534E]">{t("practice.leaveBody")}</p>
          <button type="button" className="btn-primary mt-6" onClick={leave}>{t("lesson.leave")}</button>
        </Sheet>
      ) : null}
    </main>
  );
}

function Prompt({ card, pinyin, locale }: { card: SavedCard; pinyin: boolean; locale: "en" | "es" }) {
  const item = getLearnable(card.itemId);
  if (!item) return null;
  if (card.cardType === "listen") {
    return (
      <div className="mt-4 flex justify-center">
        <SpeechButton text={item.hanzi} autoPlay large />
      </div>
    );
  }
  if (card.cardType === "hanzi" || card.cardType === "write") {
    return (
      <div className="mt-2 text-center">
        <p className="text-4xl font-semibold leading-tight">{item.gloss[locale]}</p>
        {card.cardType === "write" && pinyin ? <p className="mt-2 text-lg text-[#57534E]">{item.pinyin}</p> : null}
      </div>
    );
  }
  return (
    <div className="mt-2 text-center">
      <p className="font-[family-name:var(--font-hanzi)] text-[64px] font-medium leading-none">{item.hanzi}</p>
      {card.cardType === "meaning" && pinyin ? <p className="mt-2 text-lg text-[#57534E]">{item.pinyin}</p> : null}
    </div>
  );
}

/** Writes each character from memory in turn and reports the total mistakes. */
function WriteCard({ hanzi, disabled, onDone }: { hanzi: string; disabled: boolean; onDone: (ok: boolean, mistakes: number) => void }) {
  const chars = [...hanzi];
  const [at, setAt] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const char = chars[at];
  if (!char) return null;
  return (
    <div className="mt-4">
      {chars.length > 1 ? (
        <p className="mb-2 text-center text-sm font-semibold tabular-nums text-[#57534E]">{at + 1}/{chars.length}</p>
      ) : null}
      <StrokePad
        char={char}
        mode="recall"
        disabled={disabled}
        onResult={(ok, slips) => {
          const sum = mistakes + slips;
          if (!ok) {
            onDone(false, sum);
            return;
          }
          if (at + 1 < chars.length) {
            setMistakes(sum);
            setAt(at + 1);
            return;
          }
          onDone(true, sum);
        }}
      />
    </div>
  );
}

function GradeButtons({ choices, suggested, label, onPick, continueLabel }: { choices: Grade[]; suggested?: Grade; label: (grade: Grade) => string; onPick: (grade: Grade) => void; continueLabel: string }) {
  if (choices.length === 1 && choices[0] !== undefined) {
    const only = choices[0];
    return <button type="button" className="btn-primary w-full" onClick={() => onPick(only)}>{continueLabel}</button>;
  }
  return (
    <div className={`grid gap-2 ${choices.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
      {choices.map((grade) => (
        <button
          type="button"
          key={grade}
          className={`min-h-12 rounded-xl px-2 text-base font-semibold ${grade === suggested ? "bg-[#1C1917] text-white" : "border-2 border-[#E7E0D6] bg-white"}`}
          onClick={() => onPick(grade)}
        >
          {label(grade)}
        </button>
      ))}
    </div>
  );
}

function optionsFor(card: SavedCard, locale: "en" | "es", seen: Set<string>): { value: string; label: string }[] {
  const item = getLearnable(card.itemId);
  if (!item) return [];
  const pool = [...seen].filter((id) => id !== card.itemId);
  const picked = shuffle(pool, `${card.itemId}:${card.cardType}`).slice(0, 3);
  if (card.cardType === "pinyin") {
    return pinyinChoices(card.itemId, [...seen], pool, `${card.itemId}:py`).map((py) => ({ value: py, label: py }));
  }
  const ids = shuffle([card.itemId, ...picked], `${card.itemId}:${card.cardType}`);
  return ids.map((id) => {
    const row = getLearnable(id);
    const showHanzi = card.cardType === "hanzi" || card.cardType === "listen";
    return { value: id, label: showHanzi ? row?.hanzi ?? id : row?.gloss[locale] ?? id };
  });
}
