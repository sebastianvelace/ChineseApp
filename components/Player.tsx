"use client";

import { BookOpen, Check, Clock, Flame, X } from "lucide-react";
import { CharacterNotes } from "@/components/CharacterNotes";
import { LessonSeal } from "@/components/Handscroll";
import { Chip } from "@/components/ui";
import { useEffect, useRef, useState } from "react";
import { withHanzi } from "@/components/Hanzi";
import { Sheet } from "@/components/Sheet";
import { Speakable, SpeechButton, VoiceNotice } from "@/components/SpeechButton";
import { useMandarinAudio } from "@/lib/speech";
import { StrokePad } from "@/components/StrokePad";
import { TokenLine } from "@/components/TokenLine";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { buildMatches, isScored, LESSON_PASS_RATIO, lessonPassed, lessonScore, sentenceWordIds, type FirstTry } from "@/lib/lesson-score";
import { afterAnswer, initialPlays, itemKey, lessonProgress, type Play, type TurnResult } from "@/lib/lesson-queue";
import { gradedItemIds, lessonRatings } from "@/lib/srs";
import { allRadicals, characterCue, characterNote, contentTokens, getLearnable, getSentence, keepsCards, learnableByHanzi } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { localizePattern } from "@/lib/pattern";
import { useProgress } from "@/lib/progress";
import { toneless } from "@/lib/pinyin";
import { shuffle } from "@/lib/shuffle";
import { evaluateDescribeSentence, rubricPassed } from "@/lib/writing-rubric";
import type { ExerciseItem, Lesson, Locale } from "@/lib/types";
import { isGraded } from "@/lib/types";

/** "你 nǐ · you (informal)" for a wrong meaning or gap choice, so the learner sees what they picked. */
function pickedMeaning(item: ExerciseItem, selected: string | null, locale: Locale): string | undefined {
  if (!selected) return undefined;
  const word = item.type === "meaning" ? getLearnable(selected) : item.type === "blank" ? learnableByHanzi(selected) : undefined;
  return word ? `${word.hanzi} ${word.pinyin} · ${word.gloss[locale]}` : undefined;
}

function gloss(id: string, locale: Locale): string {
  return getLearnable(id)?.gloss[locale] ?? id;
}

export function Player({
  title,
  heading,
  items,
  grammar,
  onPass,
  onExit,
  onNext,
  nextLabel,
  learned,
  minutes,
  variant = "lesson",
  xpFor,
}: {
  title: string;
  /** The lesson name, shown as the intro heading under the "Lesson N" kicker. */
  heading?: string;
  items: ExerciseItem[];
  grammar?: Lesson["grammar"];
  onPass: (result: { ratio: number; correct: number; graded: number; ratings: { itemId: string; rating: 1 | 2 | 3 }[] }) => void;
  onExit: () => void;
  onNext?: () => void;
  nextLabel?: string;
  /** Item ids this lesson teaches: shown before starting and on the pass screen. */
  learned?: string[];
  minutes?: number;
  /** "test" reframes the intro and pass screen for testing out of a unit. */
  variant?: "lesson" | "test";
  /** XP this attempt earns, read once when it ends (before it is saved), so the screen shows what was awarded. */
  xpFor: (result: { correct: number; ratio: number }) => number;
}) {
  const t = useT();
  const { locale, streakBurst, sentencePinyin, xpToday, dailyGoal } = useProgress();
  const [queue, setQueue] = useState<Play[]>(() => initialPlays(items));
  // Right or wrong per turn (play key): drives the "mastered" bar and the review counter.
  const [answers, setAnswers] = useState<ReadonlyMap<string, TurnResult>>(() => new Map());
  // The turn on screen now. A result reported for any other turn (a late timer, a second tap) is dropped.
  const liveKey = useRef("");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [revealPinyin, setRevealPinyin] = useState(false);
  const [checked, setChecked] = useState<{ ok: boolean; answer: string; gloss: string; how?: "assisted" | "skipped" } | null>(null);
  const [failedToneAudio, setFailedToneAudio] = useState<string | null>(null);
  // First attempt at each graded exercise in the current run, plus mastered keys carried across missed-only retries.
  const firstTries = useRef<FirstTry[]>([]);
  const totalGraded = useRef<number | null>(null);
  const passedKeys = useRef<Set<string>>(new Set());
  const [practice, setPractice] = useState({ done: 0, total: 0 });
  const [phase, setPhase] = useState<"intro" | "play" | "end">(learned && learned.length ? "intro" : "play");
  const [leaving, setLeaving] = useState(false);
  const [lookup, setLookup] = useState<WordLookupTarget | null>(null);
  const [ratio, setRatio] = useState(0);
  const [finalXp, setFinalXp] = useState(0);
  const reported = useRef(false);
  const answeredLock = useRef(false);
  const outcomes = useRef<{ itemId: string; ok: boolean }[]>([]);
  const [missedItems, setMissedItems] = useState<ExerciseItem[]>([]);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index, phase]);
  const current = queue[index];
  const audioItemId = current && "itemId" in current.item ? current.item.itemId : undefined;
  const audioText = audioItemId ? getLearnable(audioItemId)?.hanzi ?? "" : "";
  const voice = useMandarinAudio(audioText);
  const silent = voice === "missing" || voice === "unsupported";
  useEffect(() => {
    liveKey.current = current?.key ?? "";
  }, [current?.key]);

  function resetRun(nextItems: readonly ExerciseItem[], clearHistory: boolean) {
    reported.current = false;
    answeredLock.current = false;
    outcomes.current = [];
    firstTries.current = [];
    if (clearHistory) {
      totalGraded.current = null;
      passedKeys.current = new Set();
    }
    setQueue(initialPlays(nextItems));
    setAnswers(new Map());
    setIndex(0);
    setFailedToneAudio(null);
    setSelected(null);
    setPlaced([]);
    setRevealPinyin(false);
    setChecked(null);
    setRatio(0);
    setPhase("play");
  }

  /** Retry only failed exercises without repeating teaching cards or already-passed questions. */
  function retryMissed() {
    if (missedItems.length > 0) {
      resetRun(missedItems, false);
      return;
    }
    resetRun(items, true);
  }

  function restartFull() {
    resetRun(items, true);
  }

  if ((phase === "end" || !current) && !(passedNow(ratio))) {
    return (
      <>
        <FailScreen
          ratio={ratio}
          missedIds={missedIds}
          missedCount={missedItems.length}
          locale={locale}
          onLookup={setLookup}
          onRetry={retryMissed}
          onFullRestart={restartFull}
          onExit={onExit}
        />
        {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
      </>
    );
  }

  if (phase === "intro") {
    return (
      <LessonIntro
        title={title}
        heading={heading}
        itemIds={learned ?? []}
        grammar={grammar}
        minutes={minutes}
        variant={variant}
        locale={locale}
        showPinyin={sentencePinyin(learned ?? [])}
        onStart={() => setPhase("play")}
        onExit={onExit}
      />
    );
  }

  if (phase === "end" || !current) {
    const words = (learned ?? []).map((id) => getLearnable(id)).filter((row) => !!row);
    const totalToday = xpToday + finalXp;
    const goalLeft = Math.max(0, dailyGoal - totalToday);
    return (
      <main className="animate-enter flex min-h-full flex-col px-5 py-8 md:px-8 md:py-10">
        <div className="handscroll-result">
          <LessonSeal className="handscroll-result-seal" />
          <h1 className="handscroll-title mt-4 text-3xl md:text-4xl">{t(variant === "test" ? "test.passTitle" : "lesson.passTitle")}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <Chip tone="accent">{t("pass.score", { score: Math.round(ratio * 100) })}</Chip>
            <Chip tone="warm">{t("lesson.xp", { count: finalXp })}</Chip>
            {practice.total > 0 ? <Chip tone="neutral">{t("pass.practice", { done: practice.done, total: practice.total })}</Chip> : null}
            {streakBurst ? (
              <Chip tone="warm">
                <Flame size={14} className="mr-1 text-progress-ink" aria-hidden /> {t("lesson.streak", { count: streakBurst })}
              </Chip>
            ) : null}
          </div>
        </div>
        {dailyGoal > 0 ? (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
            <div className="flex items-baseline justify-between gap-2 text-sm font-semibold md:text-base">
              <span>{t(goalLeft === 0 ? "pass.goalDone" : "pass.goalClose", { count: goalLeft })}</span>
              <span className="tabular-nums text-muted">{Math.min(totalToday, dailyGoal)}/{dailyGoal} XP</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
              <div className="progress-fill h-full rounded-full bg-progress" style={{ width: `${Math.min(100, (totalToday / dailyGoal) * 100)}%` }} />
            </div>
          </div>
        ) : null}
        {words.length ? (
          <section className="mt-6" aria-labelledby="learned-title">
            <h2 id="learned-title" className="text-sm font-semibold uppercase tracking-wide text-muted">{t(variant === "test" ? "test.known" : "pass.learned")}</h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {words.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-card">
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-[family-name:var(--font-hanzi)] text-[28px] font-medium md:text-[32px]"><Speakable text={row.hanzi} pronunciation={row.pinyin} /></span>
                    <span className="text-muted md:text-lg">{row.pinyin}</span>
                    <span className="md:text-lg">{row.gloss[locale]}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: row.hanzi, pinyin: row.pinyin, itemId: row.id })} />
                    <SpeechButton text={row.hanzi} pronunciation={row.pinyin} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted md:text-base">{t("pass.inPractice")}</p>
          </section>
        ) : null}
        <div className="mt-8 flex flex-col gap-3">
          {onNext ? (
            <button type="button" className="btn-primary" onClick={onNext}>
              {nextLabel}
            </button>
          ) : null}
          <button type="button" className={onNext ? "btn-ghost" : "btn-primary"} onClick={onExit}>
            {t("lesson.unit")}
          </button>
        </div>
        {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
      </main>
    );
  }

  // The bar fills with exercises answered right at least once; a miss never moves it.
  // On a retried question the counter shows fixed misses out of all misses.
  const progress = lessonProgress(queue, answers);
  const reviewing = current.recycle;
  const reviewTotal = progress.missed;
  const reviewDone = progress.fixed;
  const bar = reviewing ? (reviewTotal ? reviewDone / reviewTotal : 1) : progress.planned === 0 ? 1 : progress.mastered / progress.planned;

  function finish(ok: boolean, answer: string, glossText = "", itemIds?: string[], forKey = current.key, how?: "assisted" | "skipped") {
    if (answeredLock.current || forKey !== liveKey.current) return;
    answeredLock.current = true;
    const result = how ?? ok;
    setAnswers((prev) => new Map(prev).set(current.key, result));
    if (!current.recycle) {
      firstTries.current.push({ item: current.item, result });
      // Watching the answer or skipping gives the schedule nothing to rate.
      if (!how) for (const itemId of itemIds ?? gradedItemIds(current.item)) outcomes.current.push({ itemId, ok });
    }
    setChecked({ ok, answer, gloss: glossText, how });
  }

  function onCheck() {
    const item = current.item;
    if (item.type === "meaning") {
      const ok = selected === item.itemId;
      finish(ok, gloss(item.itemId, locale), getLearnable(item.itemId)?.hanzi ?? "");
      return;
    }
    if (item.type === "pinyin") {
      const answer = getLearnable(item.itemId)?.pinyin ?? "";
      finish(selected === answer, answer, gloss(item.itemId, locale));
      return;
    }
    if (item.type === "blank") {
      const sentence = getSentence(item.sentenceId);
      const token = sentence ? contentTokens(sentence)[item.blankAt] : undefined;
      const answer = token?.text ?? "";
      const tokenId = token?.wordId ?? token?.supportId;
      finish(selected === answer, answer, tokenId ? gloss(tokenId, locale) : "", tokenId && keepsCards(tokenId) ? [tokenId] : []);
      return;
    }
    if (item.type === "choose-sentence") {
      const sentence = getSentence(item.sentenceId);
      if (sentence) finish(selected === sentence.hanzi, sentence.hanzi, sentence.translation[locale]);
      return;
    }
    if (item.type === "build") {
      const sentence = getSentence(item.sentenceId);
      const tokens = sentence ? contentTokens(sentence) : [];
      const ok = buildMatches(placed, tokens, item.extras, sentence?.acceptedAnswers ?? []);
      finish(ok, sentence?.hanzi ?? "", sentence?.translation[locale] ?? "", sentenceWordIds(tokens).filter(keepsCards));
      return;
    }
    if (item.type === "tone") {
      finish(selected === String(item.tone), t(`tone.${item.tone}`), gloss(item.itemId, locale));
      return;
    }
    if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId);
      const answer = radical ? `${radical.variant} · ${radical.gloss[locale]}` : item.char;
      finish(selected === item.radicalId, answer, radical?.hint[locale] ?? "");
      return;
    }
    if (item.type === "component") {
      const note = characterNote(item.char);
      finish(selected === item.answer, `${item.char} = ${note?.parts ?? item.answer}`, note?.note[locale] ?? "");
    }
  }

  function onContinue() {
    const result = checked?.how ?? checked?.ok ?? false;
    advance(isGraded(current.item) ? afterAnswer(queue, index, result) : queue, index + 1);
  }

  /** Without a Chinese voice a "which tone do you hear?" question can't be answered: drop it, ungraded. */
  function skipUnplayable() {
    advance(queue.filter((_, at) => at !== index), index);
  }

  function advance(nextQueue: Play[], nextIndex: number) {
    if (nextIndex >= nextQueue.length) {
      setQueue(nextQueue);
      // The pass ratio accumulates first-try wins across retries (failed exercises only).
      const score = lessonScore(firstTries.current);
      if (totalGraded.current === null) totalGraded.current = score.graded;
      for (const row of firstTries.current) {
        if (isScored(row.item) && row.result === true) passedKeys.current.add(itemKey(row.item));
      }
      const seenFailed = new Set<string>();
      const failedNow: ExerciseItem[] = [];
      for (const row of firstTries.current) {
        if (!isScored(row.item) || row.result === true) continue;
        const key = itemKey(row.item);
        if (seenFailed.has(key)) continue;
        seenFailed.add(key);
        failedNow.push(row.item);
      }
      const total = totalGraded.current || score.graded;
      const cumulativeCorrect = total > 0 ? Math.min(total, passedKeys.current.size) : score.correct;
      const nextRatio = total === 0 ? 1 : cumulativeCorrect / total;
      setPractice(score.practice);
      setFinalXp(xpFor({ correct: cumulativeCorrect, ratio: nextRatio }));
      setRatio(nextRatio);
      setMissedItems(failedNow);
      setMissedIds([...new Set(outcomes.current.filter((row) => !row.ok).map((row) => row.itemId))]);
      setPhase("end");
      if (lessonPassed(cumulativeCorrect, total) && !reported.current) {
        reported.current = true;
        onPass({ ratio: nextRatio, correct: cumulativeCorrect, graded: total, ratings: lessonRatings(outcomes.current) });
      }
      return;
    }
    setQueue(nextQueue);
    setIndex(nextIndex);
    answeredLock.current = false;
    setSelected(null);
    setPlaced([]);
    setChecked(null);
    setRevealPinyin(false);
  }

  const canCheck =
    current.item.type === "build"
      ? (() => {
          const row = getSentence(current.item.sentenceId);
          // An accepted answer can use a different number of tiles (你好 / 您好, 吗 / 是不是).
          return row ? (row.acceptedAnswers?.length ? placed.length >= 2 : placed.length === contentTokens(row).length) : false;
        })()
      : current.item.type === "line" ||
          current.item.type === "teach" ||
          current.item.type === "teach-set" ||
          current.item.type === "stroke" ||
          current.item.type === "write-sentence" ||
          current.item.type === "describe-image" ||
          current.item.type === "match"
        ? false
        : selected !== null;

  // Why it was wrong: what the chosen option actually means.
  const picked = checked && !checked.ok && !checked.how ? pickedMeaning(current.item, selected, locale) : undefined;
  const feedbackLookup = checked ? lookupTargetForItem(current.item) : null;

  return (
    <main className="flex min-h-full flex-col px-5 py-4 md:px-8 md:py-6">
      <PlayHotkeys
        active={!leaving && !lookup}
        item={current.item}
        checked={!!checked}
        silent={silent}
        canCheck={canCheck}
        onSelect={setSelected}
        onCheck={onCheck}
        onContinue={onContinue}
        onSkip={skipUnplayable}
      />
      <div className="mb-2 flex items-center gap-3">
        <button
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
          aria-label={t("lesson.leave")}
          onClick={() => setLeaving(true)}
        >
          <X size={22} aria-hidden />
        </button>
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={reviewing ? reviewTotal : progress.planned}
          aria-valuenow={reviewing ? reviewDone : progress.mastered}
          aria-label={reviewing ? t("lesson.reviewPhase") : t("lesson.progress")}
        >
          <div className={`progress-fill h-full rounded-full ${reviewing ? "bg-reward" : "bg-progress"}`} style={{ width: `${Math.min(100, bar * 100)}%` }} />
        </div>
        <p className="text-sm font-semibold tabular-nums text-muted md:text-base">{reviewing ? `${reviewDone}/${reviewTotal}` : `${progress.mastered}/${progress.planned}`}</p>
      </div>
      {audioText ? <VoiceNotice text={audioText} /> : null}
      <h1 className="mb-4 text-sm font-medium text-muted md:text-base">{reviewing ? <span className="font-semibold text-ink"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-gold align-middle" aria-hidden />{t("lesson.reviewPhase")} · </span> : null}{title}</h1>
      <div className="flex-1">
        {silent && current.item.type === "tone" ? (
          <p role="note" className="rounded-2xl bg-secondary-soft px-4 py-3 text-base text-secondary-strong md:text-lg">{t("audio.skipListening")}</p>
        ) : (
        <Card
          key={current.key}
          item={current.item}
          grammar={grammar}
          locale={locale}
          silent={silent}
          showPinyin={revealPinyin || sentencePinyin(itemIdsOf(current.item))}
          selected={selected}
          placed={placed}
          checked={checked}
          onSelect={setSelected}
          onPlace={setPlaced}
          onReveal={() => setRevealPinyin(true)}
          onLookup={setLookup}
          onToneAudioError={() => setFailedToneAudio(current.key)}
          onResolved={(ok, answer, how) => finish(ok, answer, "", undefined, current.key, how)}
        />
        )}
      </div>
      <div className="sticky bottom-0 z-10 mt-auto bg-paper pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:py-6">
        {checked ? (
          <div className="animate-feedback mb-3 rounded-2xl border border-line bg-surface px-4 py-3.5 md:px-5" data-verdict={checked.ok ? "correct" : "incorrect"} role="status" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`flex items-center gap-2 text-base font-bold md:text-lg ${checked.ok ? "text-success" : "text-danger"}`}>
                {checked.ok ? <Check size={20} strokeWidth={3} aria-hidden /> : <X size={20} strokeWidth={3} aria-hidden />}
                {checked.ok ? t("lesson.correct") : t(checked.how === "skipped" ? "lesson.wrong" : "scroll.correction")}
              </p>
              {feedbackLookup ? <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup(feedbackLookup)} /> : null}
            </div>
            {checked.ok ? null : (
              <>
                <p className={`mt-1 text-lg md:text-xl ${/[\u3400-\u9fff]/.test(checked.answer) ? "font-[family-name:var(--font-hanzi)]" : ""}`}>{checked.answer}</p>
                {checked.gloss && checked.gloss !== checked.answer ? (
                  <p className={`mt-1 text-muted md:text-base ${/[\u3400-\u9fff]/.test(checked.gloss) ? "font-[family-name:var(--font-hanzi)] text-lg" : ""}`}>{checked.gloss}</p>
                ) : null}
                {picked ? <p className="mt-2 text-sm text-muted md:text-base">{t("lesson.picked", { picked })}</p> : null}
              </>
            )}
          </div>
        ) : null}
        {silent && current.item.type === "tone" && !checked ? (
          <button type="button" className="btn-primary" onClick={skipUnplayable}>
            {t("lesson.continue")}
          </button>
        ) : current.item.type === "teach" || current.item.type === "teach-set" || current.item.type === "line" || ((current.item.type === "stroke" || current.item.type === "write-sentence" || current.item.type === "describe-image" || current.item.type === "match") && checked) ? (
          <button className="btn-primary" onClick={onContinue}>
            {t("lesson.continue")}
          </button>
        ) : current.item.type === "stroke" || current.item.type === "write-sentence" || current.item.type === "describe-image" || current.item.type === "match" ? null : checked ? (
          <button className="btn-primary" onClick={onContinue}>
            {t("lesson.continue")}
          </button>
        ) : (
          <button type="button" className="btn-primary" disabled={!canCheck} onClick={onCheck}>
            {t("lesson.check")}
          </button>
        )}
        {!silent && !checked && current.item.type === "tone" && failedToneAudio === current.key ? (
          <button type="button" className="btn-ghost mt-2" onClick={skipUnplayable}>{t("audio.skipUnavailable")}</button>
        ) : null}
      </div>
      {leaving ? (
        <Sheet title={t("lesson.leaveTitle")} closeLabel={t("sheet.close")} onClose={() => setLeaving(false)}>
          <p className="text-base text-muted">{t("lesson.leaveBody")}</p>
          <button type="button" className="btn-primary mt-6" onClick={onExit}>
            {t("lesson.leave")}
          </button>
        </Sheet>
      ) : null}
      {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
    </main>
  );
}

function PlayHotkeys({
  active,
  item,
  checked,
  silent,
  canCheck,
  onSelect,
  onCheck,
  onContinue,
  onSkip,
}: {
  active: boolean;
  item: ExerciseItem;
  checked: boolean;
  silent: boolean;
  canCheck: boolean;
  onSelect: (id: string) => void;
  onCheck: () => void;
  onContinue: () => void;
  onSkip: () => void;
}) {
  useEffect(() => {
    if (!active) return;
    const options =
      item.type === "meaning" ||
      item.type === "pinyin" ||
      item.type === "blank" ||
      item.type === "choose-sentence" ||
      item.type === "radical" ||
      item.type === "component"
        ? item.options
        : item.type === "tone"
          ? ["1", "2", "3", "4", "5"]
          : null;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (options && !checked && !(silent && item.type === "tone")) {
        const digit = Number(event.key);
        if (Number.isInteger(digit) && digit >= 1 && digit <= options.length) {
          event.preventDefault();
          onSelect(options[digit - 1]!);
          return;
        }
      }
      if (event.key !== "Enter" || target?.tagName === "BUTTON") return;
      const simpleContinue =
        item.type === "teach" ||
        item.type === "teach-set" ||
        item.type === "line" ||
        (silent && item.type === "tone");
      if (silent && item.type === "tone" && !checked) {
        event.preventDefault();
        onSkip();
      } else if (checked || simpleContinue) {
        event.preventDefault();
        onContinue();
      } else if (canCheck) {
        event.preventDefault();
        onCheck();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, item, checked, silent, canCheck, onSelect, onCheck, onContinue, onSkip]);
  return null;
}

function Card({
  item,
  grammar,
  locale,
  silent,
  showPinyin,
  selected,
  placed,
  checked,
  onSelect,
  onPlace,
  onReveal,
  onLookup,
  onToneAudioError,
  onResolved,
}: {
  item: ExerciseItem;
  grammar?: Lesson["grammar"];
  locale: Locale;
  silent: boolean;
  showPinyin: boolean;
  selected: string | null;
  placed: string[];
  checked: { ok: boolean } | null;
  onSelect: (id: string) => void;
  onPlace: (keys: string[]) => void;
  onReveal: () => void;
  onLookup: (target: WordLookupTarget) => void;
  onToneAudioError: () => void;
  onResolved: (ok: boolean, answer: string, how?: "assisted" | "skipped") => void;
}) {
  const t = useT();
  if (item.type === "teach-set") {
    return (
      <div>
        {item.showGrammar && grammar ? (
          <div className="mb-4 rounded-2xl border border-line bg-surface p-4 md:p-5">
            <p className="font-[family-name:var(--font-hanzi)] text-xl md:text-2xl">{localizePattern(grammar.pattern, locale)}</p>
            <p className="mt-2 text-base leading-6 text-muted md:text-lg">{grammar.body[locale]}</p>
          </div>
        ) : null}
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {item.itemIds.map((id) => {
            const row = getLearnable(id);
            if (!row) return null;
            return (
              <article key={id} className="flex flex-col items-center rounded-2xl border border-line bg-surface px-2 py-4 text-center md:px-4 md:py-5">
                <p className="font-[family-name:var(--font-hanzi)] text-[64px] leading-none font-medium md:text-[74px]"><Speakable text={row.hanzi} pronunciation={row.pinyin} /></p>
                <SpeechButton text={row.hanzi} pronunciation={row.pinyin} />
                {showPinyin ? <p className="mt-2 text-lg text-muted md:text-xl">{row.pinyin}</p> : null}
                {showPinyin && row.pinyinSpoken !== row.pinyin ? <p className="text-sm text-muted md:text-base">{t("word.pronounced", { pinyin: row.pinyinSpoken })}</p> : null}
                <p className="mt-1 text-base text-muted md:text-lg">{row.gloss[locale]}</p>
                <div className="mt-2">
                  <WordLookupButton label={t("lookup.cta")} onClick={() => onLookup({ hanzi: row.hanzi, pinyin: row.pinyin, itemId: row.id })} />
                </div>
              </article>
            );
          })}
        </div>
        {!showPinyin ? (
          <button type="button" className="mt-3 inline-flex min-h-11 items-center text-base font-semibold text-secondary md:text-lg" onClick={onReveal}>{t("lesson.showPinyin")}</button>
        ) : null}
      </div>
    );
  }

  if (item.type === "teach") {
    const ids = [item.itemId];
    return (
      <div>
        {item.showGrammar && grammar ? (
          <p className="mb-4 inline-block rounded-full border border-line bg-surface px-4 py-2 font-[family-name:var(--font-hanzi)] text-base md:text-lg">{localizePattern(grammar.pattern, locale)}</p>
        ) : null}
        <div className="flex flex-col gap-3">
          {ids.map((id) => {
            const row = getLearnable(id);
            const exampleId = item.exampleId;
            const example = exampleId ? getSentence(exampleId) : undefined;
            if (!row) return null;
            return (
              <article key={id} className="rounded-2xl border border-line bg-surface p-5 text-center shadow-card md:p-7">
                <p className="font-[family-name:var(--font-hanzi)] text-[64px] leading-none font-medium md:text-[78px]"><Speakable text={row.hanzi} pronunciation={row.pinyin} /></p>
                <SpeechButton text={row.hanzi} pronunciation={row.pinyin} />
                {showPinyin ? <p className="mt-2 text-lg text-muted md:text-2xl">{row.pinyin}</p> : (
                  <button type="button" className="mt-2 inline-flex min-h-11 items-center text-base font-semibold text-secondary md:text-lg" onClick={onReveal}>{t("lesson.showPinyin")}</button>
                )}
                {showPinyin && row.pinyinSpoken !== row.pinyin ? <p className="text-sm text-muted md:text-base">{t("word.pronounced", { pinyin: row.pinyinSpoken })}</p> : null}
                <p className="mt-3 text-lg font-medium md:text-xl">{row.gloss[locale]}</p>
                <CharacterNotes hanzi={row.hanzi} locale={locale} className="mt-4" />
                {example ? (
                  <div className="mt-4 text-left">
                    <TokenLine tokens={example.tokens} />
                    <p className="mt-1 text-base text-muted md:text-lg">{example.translation[locale]}</p>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (item.type === "line") {
    const sentence = getSentence(item.sentenceId);
    if (!sentence) return null;
    return (
      <article className="rounded-2xl border border-line bg-surface p-5 md:p-6">
        {sentence.speaker ? <p className="text-base font-semibold text-muted md:text-lg">{sentence.speaker}</p> : null}
        <div className="mt-3 flex items-center justify-center gap-2">
          <TokenLine tokens={sentence.tokens} size="card" />
          <SpeechButton text={sentence.hanzi} />
        </div>
        {showPinyin ? <p className="mt-2 text-lg text-muted md:text-xl">{sentence.pinyin}</p> : null}
        <p className="mt-3 md:text-lg">{sentence.translation[locale]}</p>
      </article>
    );
  }

  if (item.type === "meaning" || item.type === "pinyin") {
    const row = getLearnable(item.itemId);
    const hasToneSandhiNote = row && row.pinyin !== row.pinyinSpoken;
    return (
      <div>
        <p className="text-center text-base font-semibold md:text-xl">{t(item.type === "meaning" ? "prompt.meaning" : "prompt.pinyin")}</p>
        {item.type === "pinyin" && (hasToneSandhiNote || !silent) ? (
          <p className="mt-1 text-center text-sm text-muted md:text-base">{t(hasToneSandhiNote ? "prompt.pinyinDictionary" : "prompt.pinyinListen")}</p>
        ) : null}
        <div className="mt-2 flex items-center justify-center gap-2">
          <p className="text-center font-[family-name:var(--font-hanzi)] text-[64px] font-medium md:text-[78px]">{row?.hanzi ? <Speakable text={row.hanzi} pronunciation={row.pinyin} /> : null}</p>
          {row?.hanzi ? <SpeechButton text={row.hanzi} pronunciation={row.pinyin} /> : null}
        </div>
        {item.type === "meaning" && showPinyin ? <p className="mt-2 text-center text-lg text-muted md:text-xl">{row?.pinyin}</p> : null}
        <div className="choice-grid">
          {item.options.map((option, idx) => {
            const label = item.type === "meaning" ? gloss(option, locale) : option;
            const correctValue = item.type === "meaning" ? item.itemId : getLearnable(item.itemId)?.pinyin ?? "";
            return (
              <Choice key={option} shortcut={idx + 1} label={label} selected={selected === option} verdict={verdict(checked, selected, option, correctValue)} disabled={!!checked} onClick={() => onSelect(option)} />
            );
          })}
        </div>
      </div>
    );
  }

  if (item.type === "blank") {
    const sentence = getSentence(item.sentenceId);
    const tokens = sentence ? contentTokens(sentence) : [];
    return (
      <div>
        <p className="text-base font-semibold md:text-xl">{t("prompt.blank")}</p>
        <p className="mt-1 text-lg md:text-xl">{sentence?.translation[locale]}</p>
        <div className="mt-4">
          <TokenLine tokens={sentence?.tokens ?? []} size="sentence" blankAt={item.blankAt} blankRevealed={!!checked} />
        </div>
        <div className="choice-grid">
          {item.options.map((option, idx) => (
            <Choice key={option} shortcut={idx + 1} label={option} selected={selected === option} verdict={verdict(checked, selected, option, tokens[item.blankAt]?.text ?? "")} disabled={!!checked} onClick={() => onSelect(option)} />
          ))}
        </div>
      </div>
    );
  }

  if (item.type === "choose-sentence") {
    const sentence = getSentence(item.sentenceId);
    return (
      <div>
        <p className="text-base font-semibold md:text-xl">{t("prompt.chooseSentence")}</p>
        <p className="mt-1 text-lg md:text-xl">{sentence?.translation[locale]}</p>
        <div className="choice-grid">
          {item.options.map((option, idx) => <Choice key={option} shortcut={idx + 1} label={option} selected={selected === option}
            verdict={verdict(checked, selected, option, sentence?.hanzi ?? "")} disabled={!!checked} onClick={() => onSelect(option)} />)}
        </div>
        {checked && sentence ? (
          <div className="mt-4">
            <TokenLine tokens={sentence.tokens} size="sentence" />
          </div>
        ) : null}
      </div>
    );
  }

  if (item.type === "tone") {
    const row = getLearnable(item.itemId);
    return (
      <div>
        <p className="text-center text-base font-semibold md:text-xl">{t("tone.listen")}</p>
        <div className="mt-3 flex flex-col items-center gap-3">
          {row?.hanzi ? <SpeechButton text={row.hanzi} pronunciation={row.pinyin} onPlaybackError={onToneAudioError} large /> : null}
          <p lang="zh-CN" className="text-center font-[family-name:var(--font-hanzi)] text-[56px] leading-none font-medium md:text-[68px]">{row?.hanzi}</p>
        </div>
        {/* Syllables without tone marks, so the answer is not on screen. */}
        <p className="mt-2 text-center text-lg text-muted md:text-xl">{toneless(row?.pinyinNumbered ?? "")}</p>
        <div className="choice-grid">
          {[1, 2, 3, 4, 5].map((tone) => (
            <Choice key={tone} shortcut={tone} label={t(`tone.${tone}`)} selected={selected === String(tone)} verdict={verdict(checked, selected, String(tone), String(item.tone))} disabled={!!checked} onClick={() => onSelect(String(tone))} />
          ))}
        </div>
      </div>
    );
  }

  if (item.type === "radical") {
    return (
      <div>
        <p className="text-center text-base font-semibold text-muted md:text-xl">{t("radical.prompt")}</p>
        <p className="mt-2 text-center font-[family-name:var(--font-hanzi)] text-[64px] font-medium md:text-[78px]">{item.char}</p>
        <div className="choice-grid">
          {item.options.map((id, idx) => {
            const radical = allRadicals().find((row) => row.id === id);
            const label = radical ? `${radical.variant} · ${radical.gloss[locale]}` : id;
            return <Choice key={id} shortcut={idx + 1} label={label} selected={selected === id} verdict={verdict(checked, selected, id, item.radicalId)} disabled={!!checked} onClick={() => onSelect(id)} />;
          })}
        </div>
      </div>
    );
  }

  if (item.type === "component") {
    const cue = characterCue(item.char, item.itemId);
    const shownPattern = selected ? item.pattern.replace("____", selected) : item.pattern;
    return (
      <div>
        <p className="text-center text-base font-semibold md:text-xl">{t("component.prompt")}</p>
        <p className="mt-3 text-center font-[family-name:var(--font-hanzi)] text-[44px] leading-none font-medium md:text-[56px]">{shownPattern}</p>
        {cue ? (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-base text-muted md:text-lg">
            <span className="font-semibold text-ink">{cue.pinyin}</span>
            <span>· {cue.gloss[locale]}</span>
            <SpeechButton text={cue.context ?? item.char} pronunciation={cue.pinyin} />
          </div>
        ) : null}
        <div className="choice-grid">
          {item.options.map((option, idx) => (
            <Choice key={option} shortcut={idx + 1} label={option} selected={selected === option} verdict={verdict(checked, selected, option, item.answer)} disabled={!!checked} onClick={() => onSelect(option)} />
          ))}
        </div>
      </div>
    );
  }

  if (item.type === "stroke") {
    return <StrokePad char={item.char} itemId={item.itemId} disabled={!!checked} onResult={(ok, _mistakes, how) => onResolved(ok, item.char, how === "clean" ? undefined : how)} />;
  }

  if (item.type === "write-sentence") {
    const sentence = getSentence(item.sentenceId);
    const tokens = sentence?.tokens ?? [];
    const contentPositions = tokens.map((_, idx) => tokens.slice(0, idx + 1).filter((part) => part.kind !== "punct").length - 1);
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-surface p-4 text-center shadow-card">
          <p className="text-sm font-semibold text-muted">{t("writeSentence.prompt")}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1 font-[family-name:var(--font-hanzi)] text-2xl leading-10" lang="zh-CN">
            {tokens.map((part, idx) => {
              if (part.kind === "punct" || contentPositions[idx] !== item.blankAt) {
                return <span key={idx}>{part.text}</span>;
              }
              const chars = [...part.text];
              return (
                <span key={idx} className="inline-flex items-center">
                  {chars.map((ch, ci) =>
                    ci === item.charIndex ? (
                      checked ? (
                        <span key={ci} className="mx-0.5 font-semibold text-success">{ch}</span>
                      ) : (
                        <span key={ci} lang="en" className="mx-1 inline-flex min-h-8 items-center rounded-lg bg-secondary-soft px-2 font-sans text-base font-semibold text-secondary-strong">
                          {item.charPinyin}
                        </span>
                      )
                    ) : (
                      <span key={ci}>{ch}</span>
                    ),
                  )}
                </span>
              );
            })}
            {sentence ? <SpeechButton text={sentence.hanzi} /> : null}
          </div>
          {sentence ? <p className="mt-1 text-base text-muted">{sentence.translation[locale]}</p> : null}
        </div>
        <StrokePad char={item.char} itemId={item.itemId} mode="recall" disabled={!!checked} onResult={(ok, _mistakes, how) => onResolved(ok, item.char, how === "clean" ? undefined : how)} />
      </div>
    );
  }

  if (item.type === "describe-image") {
    return (
      <DescribeImageCard
        itemId={item.itemId}
        sentenceId={item.sentenceId}
        picture={item.picture}
        locale={locale}
        showPinyin={showPinyin}
        disabled={!!checked}
        onDone={(ok, answer, how) => onResolved(ok, answer, how)}
      />
    );
  }

  if (item.type === "match") {
    return <MatchBoard itemIds={item.itemIds} locale={locale} disabled={!!checked} onDone={(ok) => onResolved(ok, "")} />;
  }

  if (item.type !== "build") return null;

  const sentence = getSentence(item.sentenceId);
  const tokens = sentence ? contentTokens(sentence) : [];
  const tiles = [...tokens.map((token) => token.text), ...item.extras].map((text, i) => ({ key: String(i), text }));
  const byKey = new Map(tiles.map((tile) => [tile.key, tile]));
  const bank = item.order.map((i) => tiles[i]).filter((tile): tile is { key: string; text: string } => !!tile && !placed.includes(tile.key));
  return (
    <div>
      <p className="text-base font-semibold md:text-xl">{t("prompt.build")}</p>
      <p className="mt-1 text-lg md:text-xl">{sentence?.translation[locale]}</p>
      {item.extras.length && !sentence?.acceptedAnswers?.length ? <p className="mt-1 text-sm text-muted md:text-base">{t("prompt.buildExtras", { count: item.extras.length })}</p> : null}
      <div className="mt-4 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-line-strong bg-surface p-3 md:min-h-20 md:p-4">
        {placed.length === 0 ? <span className="text-sm text-muted md:text-base">{t("prompt.buildHint")}</span> : null}
        {placed.map((key) => (
          <button type="button" key={key} className="tile" disabled={!!checked} onClick={() => onPlace(placed.filter((k) => k !== key))}>
            {byKey.get(key)?.text}
          </button>
        ))}
      </div>
      {checked && sentence ? (
        <div className="mt-3">
          <TokenLine tokens={sentence.tokens} size="sentence" />
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2" data-tile-bank aria-label={t("prompt.tileBank")} role="group">
        {bank.map((tile) => (
          <button type="button" key={tile.key} className="tile" disabled={!!checked} onClick={() => onPlace([...placed, tile.key])}>
            {tile.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function DescribeImageCard({
  itemId,
  sentenceId,
  picture,
  locale,
  showPinyin,
  disabled,
  onDone,
}: {
  itemId: string;
  sentenceId: string;
  picture: string;
  locale: Locale;
  showPinyin: boolean;
  disabled: boolean;
  onDone: (ok: boolean, answer: string, how?: "skipped") => void;
}) {
  const t = useT();
  const word = getLearnable(itemId);
  const sentence = getSentence(sentenceId);
  const [draft, setDraft] = useState("");
  const [stage, setStage] = useState<"write" | "rubric">("write");
  const [selfOk, setSelfOk] = useState(false);

  if (!word || !sentence) return null;
  const auto = evaluateDescribeSentence(draft, word.hanzi);
  const canPass = rubricPassed(auto, selfOk);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-surface p-5 text-center shadow-card">
        <p className="text-sm font-semibold text-muted">{t("describeImage.prompt")}</p>
        <p className="mt-3 text-5xl leading-none" aria-hidden>
          {picture}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="font-[family-name:var(--font-hanzi)] text-3xl font-medium" lang="zh-CN">
            {word.hanzi}
          </span>
          {showPinyin ? <span className="text-base text-muted">{word.pinyin}</span> : null}
          <span className="text-base text-muted">· {word.gloss[locale]}</span>
          <SpeechButton text={word.hanzi} pronunciation={word.pinyin} />
        </div>
      </div>

      <textarea
        rows={3}
        lang="zh-CN"
        value={draft}
        disabled={disabled || stage === "rubric"}
        placeholder={t("describeImage.placeholder")}
        aria-label={t("describeImage.prompt")}
        onChange={(event) => setDraft(event.target.value)}
        className="w-full rounded-2xl border-2 border-line bg-surface p-4 font-[family-name:var(--font-hanzi)] text-xl focus:border-secondary focus:outline-none disabled:opacity-80"
      />

      {stage === "write" && !disabled ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn-primary flex-1" disabled={draft.trim().length === 0} onClick={() => setStage("rubric")}>
            {t("describeImage.check")}
          </button>
          <button type="button" className="btn-ghost" onClick={() => onDone(false, sentence.hanzi, "skipped")}>
            {t("stroke.skip")}
          </button>
        </div>
      ) : null}

      {stage === "rubric" ? (
        <div className="rounded-2xl bg-surface p-4 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("describeImage.rubricTitle")}</p>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            <li className={auto.usesWord ? "text-success" : "text-danger"}>
              {auto.usesWord ? "✓ " : "✗ "}
              {t("describeImage.ruleWord", { word: word.hanzi })}
            </li>
            <li className={auto.completeSentence ? "text-success" : "text-danger"}>
              {auto.completeSentence ? "✓ " : "✗ "}
              {t("describeImage.ruleSentence")}
            </li>
            <li>
              <label className="flex cursor-pointer items-center gap-2 text-base font-medium text-ink">
                <input
                  type="checkbox"
                  checked={selfOk}
                  disabled={disabled}
                  onChange={(event) => setSelfOk(event.target.checked)}
                  className="h-4 w-4 accent-secondary"
                />
                <span>{t("describeImage.ruleMeaning")}</span>
              </label>
            </li>
          </ul>
          <div className="mt-4 rounded-xl bg-paper-sunken p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("describeImage.modelLabel")}</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="font-[family-name:var(--font-hanzi)] text-xl" lang="zh-CN">
                {sentence.hanzi}
              </p>
              <SpeechButton text={sentence.hanzi} />
            </div>
            <p className="mt-1 text-sm text-muted">{sentence.translation[locale]}</p>
          </div>
          {!disabled ? (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn-primary flex-1" disabled={!canPass} onClick={() => onDone(true, sentence.hanzi)}>
                {t("describeImage.pass")}
              </button>
              <button type="button" className="btn-ghost" onClick={() => onDone(false, sentence.hanzi)}>
                {t("describeImage.retry")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function MatchBoard({ itemIds, locale, disabled, onDone }: { itemIds: string[]; locale: Locale; disabled: boolean; onDone: (ok: boolean) => void }) {
  const t = useT();
  const hanzi = shuffle(itemIds, itemIds.join(":h"));
  const glosses = shuffle(itemIds, itemIds.join(":g"));
  const [picked, setPicked] = useState<{ side: "hanzi" | "gloss"; id: string } | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [missed, setMissed] = useState(false);
  const [shake, setShake] = useState<{ hanzi: string; gloss: string } | null>(null);
  const done = useRef(false);

  function choose(side: "hanzi" | "gloss", id: string) {
    if (disabled || matched.includes(id)) return;
    if (!picked || picked.side === side) {
      setPicked({ side, id });
      return;
    }
    const hanziId = side === "hanzi" ? id : picked.id;
    const glossId = side === "gloss" ? id : picked.id;
    if (hanziId === glossId) {
      const next = [...matched, id];
      setMatched(next);
      setPicked(null);
      if (next.length === itemIds.length && !done.current) {
        done.current = true;
        onDone(!missed);
      }
      return;
    }
    setMissed(true);
    setShake({ hanzi: hanziId, gloss: glossId });
    setPicked(null);
    window.setTimeout(() => setShake(null), 350);
  }

  function pairClass(side: "hanzi" | "gloss", id: string) {
    const selected = picked?.side === side && picked.id === id;
    const border = selected ? "border-secondary" : "border-line";
    const shaking = side === "hanzi" ? shake?.hanzi === id : shake?.gloss === id;
    return `select-ease min-h-12 rounded-xl border-2 bg-surface px-2 ${border} ${matched.includes(id) ? "opacity-40" : ""} ${shaking ? "shake" : ""}`;
  }

  return (
    <div>
      <p className="mb-3 text-base text-muted">{t("match.prompt")}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-2">
          {hanzi.map((id) => (
            <button type="button" key={id} aria-pressed={picked?.side === "hanzi" && picked.id === id} disabled={disabled || matched.includes(id)} className={`${pairClass("hanzi", id)} font-[family-name:var(--font-hanzi)] text-[22px] font-medium`} onClick={() => choose("hanzi", id)}>
              {getLearnable(id)?.hanzi}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {glosses.map((id) => (
            <button type="button" key={id} aria-pressed={picked?.side === "gloss" && picked.id === id} disabled={disabled || matched.includes(id)} className={`${pairClass("gloss", id)} text-base font-semibold`} onClick={() => choose("gloss", id)}>
              {gloss(id, locale)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function verdict(checked: { ok: boolean } | null, selected: string | null, value: string, correct: string): "correct" | "wrong" | null {
  if (!checked) return null;
  if (value === correct) return "correct";
  if (selected === value) return "wrong";
  return null;
}

function Choice({
  label,
  shortcut,
  selected,
  verdict: mark,
  disabled,
  onClick,
}: {
  label: string;
  shortcut?: number;
  selected: boolean;
  verdict: "correct" | "wrong" | null;
  disabled: boolean;
  onClick: () => void;
}) {
  const border = mark === "correct" ? "border-success bg-success/15" : mark === "wrong" ? "border-danger bg-danger/15" : selected ? "border-secondary bg-secondary-soft" : "border-line bg-surface";
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`select-ease flex min-h-12 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-base font-semibold md:min-h-14 md:px-5 md:py-3.5 md:text-lg ${border} ${mark === "wrong" ? "shake" : ""}`}
      disabled={disabled}
      onClick={onClick}
    >
      {shortcut ? (
        <span aria-hidden="true" className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line-strong text-xs font-bold text-muted md:inline-flex">
          {shortcut}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">{withHanzi(label)}</span>
      {mark === "correct" ? <Check size={20} strokeWidth={3} className="shrink-0 text-success" aria-hidden /> : mark === "wrong" ? <X size={20} strokeWidth={3} className="shrink-0 text-danger" aria-hidden /> : null}
    </button>
  );
}

const PASS_RATIO = LESSON_PASS_RATIO;

function passedNow(ratio: number): boolean {
  return ratio >= PASS_RATIO;
}

/** Failed attempt: retries missed exercises only (no repeated teaching), at a 70% pass mark. */
function FailScreen({
  ratio,
  missedIds,
  missedCount,
  locale,
  onLookup,
  onRetry,
  onFullRestart,
  onExit,
}: {
  ratio: number;
  missedIds: string[];
  missedCount: number;
  locale: Locale;
  onLookup: (target: WordLookupTarget) => void;
  onRetry: () => void;
  onFullRestart: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const score = Math.round(ratio * 100);
  const need = Math.round(PASS_RATIO * 100);
  const words = missedIds.map((id) => getLearnable(id)).filter((row) => !!row);
  return (
    <main className="animate-enter flex min-h-full flex-col px-5 py-8 md:px-8 md:py-10">
      <h1 className="text-3xl font-bold md:text-4xl">{t("lesson.failTitle")}</h1>
      <p className="mt-2 text-lg md:text-xl">{t("fail.score", { score, need })}</p>
      <div className="relative mt-4 h-3 rounded-full bg-line" role="img" aria-label={t("fail.score", { score, need })}>
        <div className="progress-fill h-full rounded-full bg-progress" style={{ width: `${score}%` }} />
        <span className="absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `${need}%` }} aria-hidden />
      </div>
      <p className="mt-4 text-base text-muted md:text-lg">{t("fail.encourage", { need })}</p>
      {words.length ? (
        <section className="mt-6" aria-labelledby="missed-title">
          <h2 id="missed-title" className="text-sm font-semibold uppercase tracking-wide text-muted">{t("fail.missed")}</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {words.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3">
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-[family-name:var(--font-hanzi)] text-[28px] font-medium md:text-[32px]"><Speakable text={row.hanzi} pronunciation={row.pinyin} /></span>
                  <span className="text-muted md:text-lg">{row.pinyin}</span>
                  <span className="md:text-lg">{row.gloss[locale]}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <WordLookupButton label={t("lookup.cta")} onClick={() => onLookup({ hanzi: row.hanzi, pinyin: row.pinyin, itemId: row.id })} />
                  <SpeechButton text={row.hanzi} pronunciation={row.pinyin} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="mt-8 flex flex-col gap-3">
        <button type="button" className="btn-primary" onClick={onRetry}>
          {missedCount > 0 ? t("fail.retryMissed", { count: missedCount }) : t("lesson.retry")}
        </button>
        {missedCount > 0 ? (
          <button type="button" className="btn-ghost" onClick={onFullRestart}>
            {t("fail.restartFull")}
          </button>
        ) : null}
        <button type="button" className="btn-ghost" onClick={onExit}>
          {t("lesson.back")}
        </button>
      </div>
    </main>
  );
}

/** "What you'll learn" before the first question. */
function LessonIntro({
  title,
  heading,
  itemIds,
  grammar,
  minutes,
  variant,
  locale,
  showPinyin,
  onStart,
  onExit,
}: {
  title: string;
  heading?: string;
  itemIds: string[];
  grammar?: Lesson["grammar"];
  minutes?: number;
  variant: "lesson" | "test";
  locale: Locale;
  showPinyin: boolean;
  onStart: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const words = itemIds.map((id) => getLearnable(id)).filter((row) => !!row);
  return (
    <main className="animate-enter flex min-h-full flex-col px-5 py-6 md:px-8 md:py-8">
      <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink" aria-label={t("lesson.back")} onClick={onExit}>
        <X size={22} aria-hidden />
      </button>
      <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-muted">{title}</p>
      <h1 className="handscroll-title mt-1 text-3xl md:text-4xl">{heading ?? t(variant === "test" ? "test.introTitle" : "intro.title")}</h1>
      {variant === "test" ? <p className="mt-2 text-base text-muted md:text-lg">{t("test.introBody")}</p> : null}
      {minutes ? (
        <p className="mt-2 inline-flex items-center gap-1.5 text-muted md:text-base">
          <Clock size={16} aria-hidden /> {t("intro.minutes", { count: minutes })} · {t("intro.passNote")}
        </p>
      ) : null}
      {heading ? <h2 className="mt-5 text-base font-semibold md:text-lg">{t("intro.title")}</h2> : null}
      <ul className={`${heading ? "mt-2" : "mt-5"} grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:gap-3`}>
        {words.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-surface px-3 py-4 text-center shadow-card">
            <p className="font-[family-name:var(--font-hanzi)] text-[40px] leading-none font-medium md:text-[48px]"><Speakable text={row.hanzi} pronunciation={row.pinyin} /></p>
            {showPinyin ? <p className="mt-2 text-muted md:text-lg">{row.pinyin}</p> : null}
            <p className="mt-1 text-sm md:text-base">{row.gloss[locale]}</p>
          </li>
        ))}
      </ul>
      {grammar ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-secondary-soft p-4 md:p-5">
          <BookOpen size={20} className="mt-0.5 shrink-0 text-secondary" aria-hidden />
          <div>
            <p className="font-semibold text-secondary-strong md:text-lg">{grammar.title[locale]}</p>
            <p className="mt-1 font-[family-name:var(--font-hanzi)] text-lg md:text-xl">{localizePattern(grammar.pattern, locale)}</p>
          </div>
        </div>
      ) : null}
      <button type="button" className="btn-primary mt-8 md:mt-auto" onClick={onStart}>
        {t("intro.start")}
      </button>
    </main>
  );
}

function lookupTargetForItem(item: ExerciseItem): WordLookupTarget | null {
  if ("itemId" in item && item.itemId) {
    const word = getLearnable(item.itemId);
    if (word) return { hanzi: word.hanzi, pinyin: word.pinyin, itemId: word.id };
    if (item.type === "radical" || item.type === "component") return { hanzi: item.char, itemId: item.itemId };
  }
  if ((item.type === "blank" || item.type === "write-sentence") && item.sentenceId) {
    const sentence = getSentence(item.sentenceId);
    const token = sentence ? contentTokens(sentence)[item.blankAt] : undefined;
    if (token) return { hanzi: token.text, pinyin: token.pinyin, itemId: token.wordId ?? token.supportId };
  }
  if (item.type === "choose-sentence" || item.type === "build") {
    const sentence = getSentence(item.sentenceId);
    if (sentence) return { hanzi: sentence.hanzi, pinyin: sentence.pinyin };
  }
  return null;
}

/** Words an exercise shows, to decide whether its pinyin is still needed. */
function itemIdsOf(item: ExerciseItem): string[] {
  if ("itemId" in item && item.itemId) return [item.itemId];
  if ("itemIds" in item) return item.itemIds;
  if ("sentenceId" in item) {
    const sentence = getSentence(item.sentenceId);
    return sentence ? sentenceWordIds(contentTokens(sentence)) : [];
  }
  return [];
}
