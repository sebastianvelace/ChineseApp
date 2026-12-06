"use client";

import { CourseText } from "@/components/CourseText";

import { X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Rating, type Grade } from "ts-fsrs";
import { withHanzi } from "@/components/Hanzi";
import { Sheet } from "@/components/Sheet";
import { SpeechButton, VoiceNotice } from "@/components/SpeechButton";
import { StrokePad } from "@/components/StrokePad";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { checkMeaning, checkPinyin } from "@/lib/answer-check";
import { pinyinChoices } from "@/lib/assemble";
import { getLearnable } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { useMandarinAudio } from "@/lib/speech";
import { queueOptions } from "@/lib/practice-options";
import { extraPractice, practiceQueue, wordSession } from "@/lib/practice-queue";
import { shuffle } from "@/lib/shuffle";
import { practiceRating, writingRating, type SavedCard } from "@/lib/srs";
import { weakestQueue } from "@/lib/mastery";
import { weakPracticeQueue } from "@/lib/weak-words";
import { assignIfOffline } from "@/lib/warm-shell";

function SessionPageContent() {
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
  const extra = params.get("extra") === "1";
  const weak = params.get("weak") === "1";
  const weakest = params.get("weakest") === "1";
  const { state, cards, answerCard, locale, pinyinFor, seen, seenItems, xp, practice } = useProgress();
  const t = useT();
  const router = useRouter();
  const [sessionId] = useState(() => crypto.randomUUID());
  const [xpStart] = useState(xp);
  const [options] = useState(() => queueOptions(practice));
  const [deck] = useState(() => {
    if (only && seen.has(only)) return wordSession(cards, only, options);
    if (only) return [];
    if (weak) return weakPracticeQueue(state, new Date(), options);
    if (weakest) return weakestQueue(state, new Date(), options);
    if (extra && practiceQueue(cards, seenItems, new Date(), options).length === 0) {
      return extraPractice(cards, seenItems, new Date(), options);
    }
    return practiceQueue(cards, seenItems, new Date(), options);
  });
  useEffect(() => {
    if (only && !seen.has(only)) router.replace("/app/practice");
  }, [only, seen, router]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [typed, setTyped] = useState("");
  const [renderedAt] = useState(() => Date.now());
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);
  const [remembered, setRemembered] = useState(0);
  const [missed, setMissed] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [lookup, setLookup] = useState<WordLookupTarget | null>(null);
  const card = deck[index];

  if (only && !seen.has(only)) return <p className="p-6">{t("loading")}</p>;

  const leave = () => {
    const dest = weak ? "/app/learn" : "/app/practice";
    if (!assignIfOffline(dest)) router.push(dest);
  };

  if (deck.length === 0) {
    return (
      <main className="px-6 py-16">
        <h1 className="text-3xl font-bold">{t("practice.none")}</h1>
        <p className="mt-2 text-base text-muted">{seen.size ? t("practice.noneBody") : t("practice.noWords")}</p>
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
        <p className="mt-1 text-muted">{t("practice.missed", { count: missed })}</p>
        <p className="mt-2 text-gold">{t("lesson.xp", { count: Math.max(0, xp - xpStart) })}</p>
        {stillDue === 0 && when ? <p className="mt-4 font-semibold">{t("practice.nextDue", { when })}</p> : null}
        <button className="btn-primary mt-8" onClick={leave}>{t("talk.done")}</button>
      </main>
    );
  }

  const item = getLearnable(card.itemId);
  const classic = practice.answerMode === "classic" && card.cardType !== "write";
  // Typing covers pinyin and meanings. Choosing characters needs an IME, so it stays multiple choice.
  const typing = practice.answerMode === "type" && (card.cardType === "meaning" || card.cardType === "pinyin" || card.cardType === "listen");
  const typeField: "meaning" | "pinyin" = card.cardType === "meaning" ? "meaning" : "pinyin";
  const choices = classic || typing || card.cardType === "write" ? [] : optionsFor(card, locale, seen);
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

  function checkTyped(giveUp = false) {
    if (!item) return;
    const result = giveUp
      ? { ok: false as const, kind: "wrong" as const }
      : typeField === "meaning"
        ? checkMeaning(typed, item.senses.map((sense) => sense.gloss[locale]))
        : checkPinyin(typed, item.pinyinNumbered || item.pinyin);
    if (result.kind === "empty") return;
    const yours = !giveUp && typed.trim() ? t("type.yours", { answer: typed.trim() }) : undefined;
    const note = result.kind === "typo" ? t("type.typo") : result.kind === "tones" ? `${t("type.tones")} ${yours ?? ""}`.trim() : result.ok ? undefined : yours;
    settle({ ok: result.ok, suggested: practiceRating(result.ok), choices: result.ok ? [Rating.Hard, Rating.Good, Rating.Easy] : [Rating.Again], note });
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
    setTyped("");
    setIndex((n) => n + 1);
  }

  const done = index;
  const total = deck.length;
  return (
    <main className="flex min-h-full flex-col px-5 py-4">
      <div className="mb-5 flex items-center gap-3">
        <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("lesson.leave")} onClick={() => setLeaving(true)}>
          <X size={22} aria-hidden />
        </button>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
          <div className="progress-fill h-full rounded-full bg-progress" style={{ width: `${total ? Math.min(100, (done / total) * 100) : 0}%` }} />
        </div>
        <p className="text-sm font-semibold tabular-nums text-muted">{done}/{total}</p>
      </div>
      {card.cardType === "listen" && item ? <VoiceNotice text={item.hanzi} /> : null}
      <p className="text-center text-sm font-semibold uppercase tracking-wide text-muted">{t(`card.${card.cardType}`)}</p>
      <Prompt card={card} pinyin={pinyinFor(card.itemId)} locale={locale} />

      {card.cardType === "write" && item ? (
        <WriteCard key={`${card.itemId}:${index}`} hanzi={item.hanzi} disabled={!!feedback} onDone={wrote} />
      ) : null}

      {choices.length ? (
        <div className="choice-grid">
          {choices.map((option) => {
            const mark = !feedback ? null : option.value === correctValue ? "correct" : selected === option.value ? "wrong" : null;
            const border = mark === "correct" ? "border-success" : mark === "wrong" ? "border-danger" : selected === option.value ? "border-secondary" : "border-line";
            return (
              <button type="button" key={option.value} aria-pressed={selected === option.value} disabled={!!feedback} className={`select-ease min-h-12 rounded-xl border-2 bg-surface px-4 text-left text-base font-semibold ${border} ${mark === "wrong" ? "shake" : ""}`} onClick={() => setSelected(option.value)}>
                {withHanzi(option.label)}
              </button>
            );
          })}
        </div>
      ) : null}

      {typing ? (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (feedback) commit(feedback.suggested);
            else checkTyped();
          }}
        >
          <label htmlFor="typed-answer" className="text-sm font-semibold text-muted">{t(typeField === "meaning" ? "type.meaningLabel" : "type.pinyinLabel")}</label>
          <input
            key={`${card.itemId}:${card.cardType}:${index}`}
            id="typed-answer"
            className={`mt-2 w-full rounded-xl border-2 bg-surface px-4 py-3 text-lg font-semibold outline-none ${feedback ? (feedback.ok ? "border-success" : "border-danger") : "border-line focus:border-secondary"}`}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            readOnly={!!feedback}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            lang={typeField === "meaning" ? locale : "zh-Latn"}
          />
          <p className="mt-2 text-sm text-muted">{t(typeField === "meaning" ? "type.meaningHint" : "type.pinyinHint")}</p>
          <button type="submit" className="sr-only" tabIndex={-1}>{t("lesson.check")}</button>
        </form>
      ) : null}

      {classic && revealed ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-4 text-center">
          <p className="font-[family-name:var(--font-hanzi)] text-[40px] leading-tight">{item?.hanzi}</p>
          <p className="mt-1 text-lg text-muted">{item?.pinyin}</p>
          <p className="mt-1 text-lg">{item?.gloss[locale]}</p>
          {item ? (
            <div className="mt-3 flex justify-center">
              <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: item.hanzi, pinyin: item.pinyin, itemId: item.id })} />
            </div>
          ) : null}
        </div>
      ) : null}

      {feedback ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2" role="status" aria-live="polite">
          <div>
            <p className={`text-lg font-semibold ${feedback.ok ? "text-success" : "text-danger"}`}>
              {feedback.ok ? t("lesson.correct") : t("lesson.wrong")} · {withHanzi(answer)}
            </p>
            {feedback.note ? <p className="mt-1 text-base text-muted">{feedback.note}</p> : null}
          </div>
          {item ? <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: item.hanzi, pinyin: item.pinyin, itemId: item.id })} /> : null}
        </div>
      ) : null}

      <div className="mt-auto pt-6">
        {feedback ? (
          <GradeButtons choices={feedback.choices} suggested={feedback.suggested} label={(grade) => t(GRADE_KEY[grade])} onPick={commit} continueLabel={t("lesson.continue")} />
        ) : classic && revealed ? (
          <GradeButtons choices={[Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]} label={(grade) => t(GRADE_KEY[grade])} onPick={commit} continueLabel={t("lesson.continue")} />
        ) : classic ? (
          <button type="button" className="btn-primary w-full" onClick={() => setRevealed(true)}>{t("card.reveal")}</button>
        ) : typing ? (
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" className="min-h-12 rounded-xl border-2 border-line bg-surface px-4 font-semibold text-muted" onClick={() => checkTyped(true)}>{t("type.dontKnow")}</button>
            <button type="button" className="btn-primary" disabled={!typed.trim()} onClick={() => checkTyped()}>{t("lesson.check")}</button>
          </div>
        ) : card.cardType === "write" ? null : (
          <button type="button" className="btn-primary w-full" disabled={!selected} onClick={check}>{t("lesson.check")}</button>
        )}
      </div>
      {leaving ? (
        <Sheet title={t("practice.leaveTitle")} closeLabel={t("sheet.close")} onClose={() => setLeaving(false)}>
          <p className="text-base text-muted">{t("practice.leaveBody")}</p>
          <button type="button" className="btn-primary mt-6" onClick={leave}>{t("lesson.leave")}</button>
        </Sheet>
      ) : null}
      {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
    </main>
  );
}

function Prompt({ card, pinyin, locale }: { card: SavedCard; pinyin: boolean; locale: "en" | "es" }) {
  const item = getLearnable(card.itemId);
  if (!item) return null;
  if (card.cardType === "listen") {
    return <ListenPrompt hanzi={item.hanzi} pinyin={item.pinyin} />;
  }
  if (card.cardType === "hanzi" || card.cardType === "write") {
    return (
      <div className="mt-2 text-center">
        <p className="text-4xl font-semibold leading-tight">{item.gloss[locale]}</p>
        {card.cardType === "write" && pinyin ? <p className="mt-2 text-lg text-muted">{item.pinyin}</p> : null}
      </div>
    );
  }
  return (
    <div className="mt-2 text-center">
      <p className="font-[family-name:var(--font-hanzi)] text-[64px] font-medium leading-none">{item.hanzi}</p>
      {card.cardType === "meaning" && pinyin ? <p className="mt-2 text-lg text-muted">{item.pinyin}</p> : null}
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
        <p className="mb-2 text-center text-sm font-semibold tabular-nums text-muted">{at + 1}/{chars.length}</p>
      ) : null}
      <StrokePad
        char={char}
        mode="recall"
        disabled={disabled}
        onResult={(done, slips, how) => {
          // Watching the answer first is not recalling it: it counts as a miss for the schedule.
          const ok = done && how === "clean";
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
          className={`min-h-12 rounded-xl px-2 text-base font-semibold ${grade === suggested ? "bg-secondary text-on-accent" : "border-2 border-line bg-surface"}`}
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

/** Listen card. Without a Chinese voice, the marked pinyin stands in for the sound. */
function ListenPrompt({ hanzi, pinyin }: { hanzi: string; pinyin: string }) {
  const t = useT();
  const voice = useMandarinAudio(hanzi);
  if (voice === "missing" || voice === "unsupported") {
    return (
      <div className="mt-4 text-center">
        <p className="text-4xl font-semibold">{pinyin}</p>
        <p className="mt-2 text-sm text-muted">{t("audio.readInstead")}</p>
      </div>
    );
  }
  return (
    <div className="mt-4 flex justify-center">
      <SpeechButton text={hanzi} pronunciation={pinyin} autoPlay large />
    </div>
  );
}

export default function SessionPage() {
  return <CourseText><SessionPageContent /></CourseText>;
}
