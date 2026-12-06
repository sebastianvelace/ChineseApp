"use client";

import { Check, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { StrokePad } from "@/components/StrokePad";
import { TokenLine } from "@/components/TokenLine";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { getLearnable } from "@/lib/content";
import {
  advanceExam,
  answersToPass,
  examCounts,
  examEstimatedScores,
  examItems,
  examPosition,
  examRecommendations,
  examTimedMinutes,
  expireExam,
  isListening,
  isWriting,
  reviewExam,
  scoreExam,
  startExam,
  UNIT_EXAM_PASS,
  type Choice,
  type Exam,
  type ExamItem,
  type ExamMode,
  type WrittenAnswer,
} from "@/lib/exam";
import type { Locale, Localized, MandarinText } from "@/lib/types";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { mandarinClip } from "@/lib/mandarin-clips";
import { playMandarin, stopIfPlaying, useChineseVoice, type SpeechPlayback } from "@/lib/speech";
import { BackLink } from "@/components/BackLink";

function AudioCue({ text, timed }: { text: string; timed: boolean }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const playback = useRef<SpeechPlayback | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
      stopIfPlaying(playback.current);
    };
  }, []);
  function play(repeats: number) {
    const fail = () => {
      if (!mounted.current) return;
      setPlaying(false);
      setFailed(true);
    };
    try {
      playback.current = playMandarin(text, {
        rate: 0.9,
        onEnd: () => {
          if (!mounted.current) return;
          if (repeats > 1) {
            timer.current = window.setTimeout(() => play(repeats - 1), 400);
          } else {
            setPlaying(false);
            setPlayed(true);
          }
        },
        onError: fail,
        onCancel: () => { if (mounted.current) setPlaying(false); },
      });
      if (!playback.current) fail();
    } catch {
      fail();
    }
  }
  return (
    <div>
      <button type="button" className="btn-primary inline-flex items-center gap-2" disabled={playing || (timed && played)}
      onClick={() => {
        setPlaying(true);
        setFailed(false);
        play(timed ? 2 : 1);
      }}>
      <Volume2 size={19} aria-hidden /> {t(playing ? "exam.playing" : "exam.audio")}
    </button>
      {failed ? <p className="mt-2 text-danger" role="status">{t("exam.audioError")}</p> : null}
    </div>
  );
}

function Prompt({
  text,
  blankAt,
  blankCharIndex,
  blankPinyin,
  hidePinyin = false,
}: {
  text: MandarinText;
  blankAt?: number;
  blankCharIndex?: number;
  blankPinyin?: string;
  hidePinyin?: boolean;
}) {
  if (blankAt === undefined) {
    return (
      <div lang="zh-CN">
        {!hidePinyin && text.pinyin ? <p className="text-muted">{text.pinyin}</p> : null}
        <p className="text-2xl font-medium">{text.hanzi}</p>
      </div>
    );
  }
  const tokens = text.tokens ?? [];
  const blankIndex = tokens.flatMap((token, index) => token.kind === "punct" ? [] : [index])[blankAt];
  return (
    <div lang="zh-CN" className="flex flex-wrap items-end gap-x-2 text-2xl font-medium">
      {tokens.map((token, i) => {
        if (i === blankIndex && blankCharIndex !== undefined) {
          return (
            <span key={i} className="inline-flex items-center gap-0.5">
              {[...token.text].map((ch, ci) =>
                ci === blankCharIndex ? (
                  <span key={ci} className="mx-0.5 inline-flex items-center rounded-lg border border-secondary/40 bg-secondary-soft px-2 py-0.5 text-lg font-semibold text-secondary-strong">
                    ({blankPinyin ?? "＿"})
                  </span>
                ) : (
                  <span key={ci}>{ch}</span>
                ),
              )}
            </span>
          );
        }
        if (i === blankIndex) return <span key={i}>（　）</span>;
        if (hidePinyin) return <span key={i}>{token.text}</span>;
        return <ruby key={i}>{token.text}<rt className="text-sm text-muted">{token.pinyin}</rt></ruby>;
      })}
    </div>
  );
}

/** One answer option. Listening options in a unit exam are text in the learner's language only. */
function ChoiceView({ choice, locale, hidePinyin = false }: { choice: Choice; locale: Locale; hidePinyin?: boolean }) {
  if ("picture" in choice) return <span className="text-4xl" role="img" aria-label={choice.label[locale]}>{choice.picture}</span>;
  if ("label" in choice) return <span className="text-lg">{choice.label[locale]}</span>;
  return <Prompt text={choice} hidePinyin={hidePinyin} />;
}

/** The same choice once the exam is over: now the Chinese may be shown. */
function RevealedChoice({ choice, locale }: { choice: Choice; locale: Locale }) {
  if ("label" in choice && "reveal" in choice) {
    return <span><span className="block">{choice.label[locale]}</span><span lang="zh-CN" className="block text-muted">{choice.reveal.hanzi} · {choice.reveal.pinyin}</span></span>;
  }
  return <ChoiceView choice={choice} locale={locale} />;
}

function ExamWritingPanel({
  item,
  locale,
  timed,
  voiceAvailable,
  inputMode,
  imeValue,
  strokeDraft,
  onToggleMode,
  onImeChange,
  onStrokeDraft,
  onSkipIme,
}: {
  item: ExamItem;
  locale: Locale;
  timed: boolean;
  voiceAvailable: boolean;
  inputMode: "stroke" | "ime";
  imeValue: string;
  strokeDraft: WrittenAnswer | undefined;
  onToggleMode: () => void;
  onImeChange: (value: string) => void;
  onStrokeDraft: (result: WrittenAnswer) => void;
  onSkipIme: () => void;
}) {
  const t = useT();
  const targetChar = item.targetChar ?? "";
  const wordAudio = item.wordIds?.[0] ? getLearnable(item.wordIds[0])?.hanzi : undefined;
  return (
    <div className="mt-3 space-y-4">
      <div className="rounded-2xl bg-surface p-4 space-y-2">
        {item.prompt ? (
          <Prompt
            text={item.prompt}
            blankAt={item.blankAt}
            blankCharIndex={item.charIndex}
            blankPinyin={item.charPinyin}
            hidePinyin
          />
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          {item.cueSlot ? <span lang="zh-CN" className="text-2xl font-medium tracking-wider">{item.cueSlot}</span> : null}
          {!item.prompt && item.charPinyin ? <span className="rounded-lg bg-secondary-soft px-2.5 py-0.5 text-lg font-semibold text-secondary-strong">{item.charPinyin}</span> : null}
          {voiceAvailable && !item.prompt && wordAudio ? <SpeechButton text={wordAudio} /> : null}
        </div>
        {item.meaning ? <p className="text-base text-muted">{t("exam.meaningCue")}: {item.meaning[locale]}</p> : null}
      </div>

      <div className="flex justify-end">
        <button type="button" className="btn-ghost" onClick={onToggleMode}>
          {t(inputMode === "stroke" ? "exam.useIme" : "exam.useGrid")}
        </button>
      </div>

      {inputMode === "stroke" ? (
        <div className="rounded-2xl bg-surface p-4">
          <StrokePad
            char={targetChar}
            disabled={Boolean(strokeDraft)}
            mode="recall"
            allowHint={!timed}
            onResult={(ok, _, how) => {
              const correct = ok && how === "clean";
              onStrokeDraft({ value: correct ? targetChar : "", method: "stroke", correct });
            }}
          />
        </div>
      ) : (
        <div className="rounded-2xl bg-surface p-4 space-y-3">
          <label className="block">
            <span className="sr-only">{t("exam.imePlaceholder")}</span>
            <input
              type="text"
              lang="zh-CN"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={imeValue}
              onChange={(event) => onImeChange(event.target.value)}
              placeholder={t("exam.imePlaceholder")}
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-2xl font-medium focus:border-secondary focus:outline-none"
            />
          </label>
          <p className="text-sm text-muted">{t("exam.imeHint")}</p>
          <div>
            <button type="button" className="btn-ghost" onClick={onSkipIme}>
              {t("stroke.skip")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function clockText(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

type Score = ReturnType<typeof scoreExam>;
export function ExamPlayer({ exam, checkpoint = false, passMark = UNIT_EXAM_PASS, unlocks, onComplete, onExit }: {
  exam: Exam;
  checkpoint?: boolean;
  /** Share that passes a unit exam. */
  passMark?: number;
  /** The unit this exam opens, if any (null when it is the last one). */
  unlocks?: { order: number; title: Localized } | null;
  onComplete: (score: Score, mode: ExamMode, canListen: boolean) => void;
  onExit: () => void;
}) {
  const t = useT();
  const { locale } = useProgress();
  const voice = useChineseVoice();
  const [attempt, setAttempt] = useState<ReturnType<typeof startExam> | null>(null);
  const [selection, setSelection] = useState<{ cursor: number; choice: number }>();
  const [writeMode, setWriteMode] = useState<"stroke" | "ime">("stroke");
  const [imeDraft, setImeDraft] = useState<{ cursor: number; value: string }>();
  const [strokeDraft, setStrokeDraft] = useState<{ cursor: number; answer: WrittenAnswer }>();
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [now, setNow] = useState(0);
  const finished = useRef(false);
  const items = examItems(exam);
  const listening = items.filter(({ type }) => isListening(type));
  const canListen = voice === "available" || (
    listening.length > 0 && listening.every(({ item }) => item.transcript && mandarinClip(item.transcript.hanzi))
  );
  const counts = examCounts(exam);
  const timedMinutes = examTimedMinutes(exam);
  const row = attempt ? items[attempt.cursor] : undefined;
  const selected = selection && selection.cursor === attempt?.cursor ? selection.choice : undefined;
  const imeValue = imeDraft && imeDraft.cursor === attempt?.cursor ? imeDraft.value : "";
  const currentStrokeDraft = strokeDraft && strokeDraft.cursor === attempt?.cursor ? strokeDraft.answer : undefined;
  const score = attempt?.phase === "finished" ? scoreExam(exam, attempt) : undefined;
  const hidePinyin = (exam.hskLevel ?? 1) >= 3 ? true : (exam.hskLevel ?? 1) >= 2 && attempt?.phase !== "reading";

  useEffect(() => {
    if (attempt?.deadline == null) return;
    const clock = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      setAttempt((current) => current ? expireExam(exam, current, time) : current);
    }, 250);
    return () => window.clearInterval(clock);
  }, [attempt?.deadline, exam]);
  useEffect(() => {
    if (!attempt || !score || finished.current) return;
    finished.current = true;
    onComplete(score, attempt.mode, canListen);
  }, [attempt, score, onComplete, canListen]);

  function begin(mode: ExamMode) {
    const started = Date.now();
    finished.current = false;
    setNow(started);
    setSelection(undefined);
    setImeDraft(undefined);
    setStrokeDraft(undefined);
    setWriteMode("stroke");
    setOnlyMistakes(false);
    setAttempt(startExam(exam, mode, started));
  }
  function next(forcedWritten?: WrittenAnswer) {
    let writtenInput = forcedWritten;
    if (!writtenInput && row && isWriting(row.type)) {
      if (writeMode === "ime") {
        const trimmed = imeValue.trim();
        if (!trimmed) return;
        writtenInput = { value: trimmed, method: "ime", correct: trimmed === (row.item.targetChar ?? "") };
      } else {
        writtenInput = currentStrokeDraft;
      }
    }
    setAttempt((current) => current ? advanceExam(exam, current, Date.now(), selected, writtenInput) : current);
    setSelection(undefined);
    setImeDraft(undefined);
    setStrokeDraft(undefined);
  }

  const canContinue = row && isWriting(row.type)
    ? (writeMode === "ime" ? imeValue.trim().length > 0 : currentStrokeDraft !== undefined)
    : selected !== undefined;
  const headingKey = row
    ? row.type === "listen-dialogue" && row.choices.every((choice) => !("picture" in choice))
      ? "exam.listen-dialogueText"
      : row.type === "read-question" && !row.item.question && row.choices.every((choice) => "label" in choice)
        ? "exam.read-meaning"
        : `exam.${row.type}`
    : "";

  useEffect(() => {
    if (!attempt || !row) return;
    if (attempt.phase !== "listening" && attempt.phase !== "reading") return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (!row || !attempt) return;
      const digit = Number(event.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= row.choices.length) {
        event.preventDefault();
        setSelection({ cursor: attempt.cursor, choice: digit - 1 });
        return;
      }
      if (event.key === "Enter" && canContinue && target?.tagName !== "BUTTON") {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-8">
      <div className="flex items-center justify-between gap-3">
        <BackLink onClick={onExit} />
      </div>
      <h1 className="mt-4 text-3xl font-bold md:text-4xl">{exam.title[locale]}</h1>

      {!attempt ? (
        <div className="mt-5 rounded-2xl border border-line bg-surface p-5 shadow-card md:p-6">
          <p className="text-base leading-relaxed md:text-lg">{t(
            checkpoint
              ? "exam.checkpointIntro"
              : counts.writing > 0
                ? "exam.introWithWriting"
                : "exam.intro",
            {
              listening: counts.listening,
              reading: counts.reading,
              writing: counts.writing,
              minutes: timedMinutes.total,
              percent: Math.round(passMark * 100),
            },
          )}</p>
          {!canListen ? (
            <p className="mt-3 rounded-xl bg-paper-sunken px-3.5 py-2.5 text-sm font-medium text-muted md:text-base">
              {checkpoint
                ? t("exam.voiceCheckpoint", { reading: counts.reading, percent: Math.round(passMark * 100) })
                : t("exam.voice")}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-3">
            {!checkpoint ? <button type="button" className="btn-primary" disabled={!canListen} onClick={() => begin("timed")}>{t("exam.timed")}</button> : null}
            {checkpoint && !canListen ? (
              <button type="button" className="btn-primary" onClick={() => begin("reading")}>{t("exam.beginCheckpointReading")}</button>
            ) : (
              <>
                <button type="button" className={checkpoint ? "btn-primary" : "btn-ghost"} disabled={!canListen} onClick={() => begin("practice")}>{t(checkpoint ? "exam.beginCheckpoint" : "exam.practice")}</button>
                <button type="button" className="btn-ghost" onClick={() => begin("reading")}>{t("exam.readingOnly")}</button>
              </>
            )}
          </div>
        </div>
      ) : null}

      {attempt?.deadline != null ? <p className="mt-3 tabular-nums text-muted">{clockText(attempt.deadline - now)}</p> : null}

      {attempt?.phase === "transfer" ? (
        <section className="mt-5 rounded-2xl bg-surface p-5">
          <h2 className="text-xl font-semibold">{t("exam.transfer")}</h2>
          <button type="button" className="btn-primary mt-4" onClick={() => next()}>{t("exam.startReading")}</button>
        </section>
      ) : null}

      {attempt && row && (attempt.phase === "reading" || attempt.phase === "listening" || attempt.phase === "writing") ? (
        <section className="mt-4" key={attempt.cursor}>
          <p className="text-sm text-muted">{t("exam.position", examPosition(exam, attempt))}</p>
          <h2 className="mt-1 text-xl font-semibold">{t(headingKey)}</h2>
          {isWriting(row.type) ? (
            <ExamWritingPanel
              item={row.item}
              locale={locale}
              timed={attempt.mode === "timed"}
              voiceAvailable={canListen}
              inputMode={writeMode}
              imeValue={imeValue}
              strokeDraft={currentStrokeDraft}
              onToggleMode={() => {
                setWriteMode((mode) => (mode === "stroke" ? "ime" : "stroke"));
                setStrokeDraft(undefined);
                setImeDraft(undefined);
              }}
              onImeChange={(value) => setImeDraft({ cursor: attempt.cursor, value })}
              onStrokeDraft={(answer) => setStrokeDraft({ cursor: attempt.cursor, answer })}
              onSkipIme={() => next({ value: "", method: "ime", correct: false })}
            />
          ) : (
            <>
              <div className="mt-3 rounded-2xl border border-line bg-surface p-4 md:p-5">
                {row.item.transcript ? <AudioCue text={row.item.transcript.hanzi} timed={attempt.mode === "timed"} /> : null}
                {row.item.prompt ? <Prompt text={row.item.prompt} blankAt={row.item.blankAt} hidePinyin={hidePinyin} /> : null}
                {row.item.question ? <div className="mt-4"><Prompt text={row.item.question} hidePinyin={hidePinyin} /></div> : null}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2" role="group" aria-label={t("exam.choices")}>
                {row.choices.map((choice, index) => (
                  <button key={index} type="button" aria-pressed={selected === index}
                    className="select-ease flex min-h-16 items-center gap-3 rounded-xl border-2 border-line bg-surface px-4 py-3.5 text-left text-base font-medium md:text-lg aria-pressed:border-secondary aria-pressed:bg-secondary-soft"
                    onClick={() => setSelection({ cursor: attempt.cursor, choice: index })}>
                    <span className="font-bold text-muted">{String.fromCharCode(65 + index)}</span>
                    <ChoiceView choice={choice} locale={locale} hidePinyin={hidePinyin} />
                  </button>
                ))}
              </div>
            </>
          )}
          <button type="button" className="btn-primary mt-5" disabled={!canContinue} onClick={() => next()}>{t("lesson.continue")}</button>
        </section>
      ) : null}

      {attempt && score ? (
        <ExamResults exam={exam} attempt={attempt} score={score} locale={locale} checkpoint={checkpoint} voiceAvailable={canListen} passMark={passMark} unlocks={unlocks}
          onlyMistakes={onlyMistakes} onToggleMistakes={() => setOnlyMistakes((value) => !value)} onRetry={() => begin(attempt.mode)} onExit={onExit} />
      ) : null}
    </main>
  );
}

function ExamResults({ exam, attempt, score, locale, checkpoint, voiceAvailable, passMark, unlocks, onlyMistakes, onToggleMistakes, onRetry, onExit }: {
  exam: Exam;
  attempt: ReturnType<typeof startExam>;
  score: Score;
  locale: Locale;
  checkpoint: boolean;
  voiceAvailable: boolean;
  passMark: number;
  unlocks?: { order: number; title: Localized } | null;
  onlyMistakes: boolean;
  onToggleMistakes: () => void;
  onRetry: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const [lookup, setLookup] = useState<WordLookupTarget | null>(null);
  const rows = reviewExam(exam, attempt);
  const wrong = rows.filter((row) => !row.correct);
  const shown = onlyMistakes ? wrong : rows;
  const graded = checkpoint && (attempt.mode !== "reading" || !voiceAvailable);
  const passed = score.ratio >= passMark;
  const missing = answersToPass(score.correct, score.total, passMark);
  const estimates = examEstimatedScores(score);
  const recommendations = !checkpoint ? examRecommendations(score.missed, score.missedGrammar) : [];
  const elapsedMs = attempt.finishedAt !== undefined ? Math.max(0, attempt.finishedAt - attempt.beganAt) : undefined;
  return (
    <section className="mt-5 rounded-2xl bg-surface p-5">
      <div role="status">
        <h2 className="text-xl font-semibold">{graded ? t(passed ? "exam.passed" : "exam.notPassed") : t("exam.results")}</h2>
        <p className="mt-2 text-2xl font-bold">{score.correct} / {score.total} · {Math.round(score.ratio * 100)}%</p>
        {graded ? <p className="text-muted">{t("exam.passMark", { percent: Math.round(passMark * 100) })}</p> : null}
        {attempt.mode !== "reading" && !checkpoint ? (
          <p className="text-muted">
            {estimates.maxTotal === 200
              ? t("exam.estimated", { score: estimates.total })
              : t("exam.estimatedTotal", { score: estimates.total, max: estimates.maxTotal })}
          </p>
        ) : null}
        {elapsedMs !== undefined && !checkpoint ? <p className="text-sm text-muted">{t("exam.timeUsed", { duration: clockText(elapsedMs) })}</p> : null}
        {graded ? (
          <p className={`mt-3 rounded-xl px-4 py-3 font-semibold ${passed ? "bg-secondary-soft text-secondary-strong" : "bg-paper-sunken"}`} data-exam-unlock>
            {passed ? (unlocks ? t("exam.unlocked", { order: unlocks.order, title: unlocks.title[locale] }) : t("exam.levelDone")) : t("exam.needMore", { count: missing })}
          </p>
        ) : checkpoint ? <p className="mt-3 text-muted">{t("exam.readingNoUnlock")}</p> : null}
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(["listening", "reading", "writing"] as const).map((part) => {
            const sectionScore = score.sections[part];
            if (!sectionScore?.total) return null;
            const partEstimate = estimates.parts.find((entry) => entry.part === part)?.score ?? 0;
            return (
              <div key={part}>
                <dt>{t(`exam.${part}`)}</dt>
                <dd>
                  {sectionScore.correct} / {sectionScore.total}
                  {!checkpoint ? <span className="ml-1.5 text-sm text-muted">({t("exam.sectionEstimate", { score: partEstimate })})</span> : null}
                </dd>
              </div>
            );
          })}
        </dl>
        {recommendations.length ? (
          <div className="mt-4 rounded-xl bg-paper-sunken p-3" data-exam-recommendations>
            <p className="text-sm font-semibold">{t("exam.recommendations")}</p>
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {recommendations.map((rec) => (
                <li key={rec.unitId}>
                  <Link href={rec.href} className="inline-flex rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-secondary-strong hover:border-secondary">
                    {t("exam.reviewUnit", { order: rec.order, title: rec.title[locale] })}
                    {rec.focus ? ` · ${rec.focus[locale]}` : ""}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {wrong.length ? <button type="button" className="btn-primary" aria-pressed={onlyMistakes} onClick={onToggleMistakes}>{t(onlyMistakes ? "exam.showAll" : "exam.reviewMistakes")}</button> : null}
        {!passed || !graded ? <button type="button" className="btn-ghost" onClick={onRetry}>{t("exam.retry")}</button> : null}
        <button type="button" className="btn-ghost" onClick={onExit}>{t("lesson.back")}</button>
      </div>
      <h3 className="mt-6 text-lg font-semibold">{t("exam.reviewTitle")}</h3>
      <ol className="mt-3 flex flex-col gap-4" aria-label={t("exam.reviewTitle")}>
        {shown.map((row) => {
          const heard = row.item.transcript ?? row.item.prompt;
          const targetChar = row.item.targetChar;
          if (isWriting(row.type)) {
            return (
              <li key={row.index} className="rounded-xl border border-line p-3" data-review-row>
                <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                  {row.correct ? <Check size={16} className="text-success" aria-hidden /> : <X size={16} className="text-danger" aria-hidden />}
                  {t("exam.position", { current: row.position, total: rows.length })} · {t(`exam.${row.type}`)}
                </p>
                {heard ? (
                  <div className="mt-2 flex items-start gap-3" lang="zh-CN">
                    <SpeechButton text={heard.hanzi} />
                    <div className="min-w-0 flex-1">
                      {heard.tokens?.length ? (
                        <>
                          <TokenLine tokens={heard.tokens} size="sentence" />
                          {heard.pinyin ? <p className="mt-0.5 text-sm text-muted">{heard.pinyin}</p> : null}
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="block text-xl">{heard.hanzi}</span>
                            <span className="block text-sm text-muted">{heard.pinyin}</span>
                          </div>
                          <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: heard.hanzi, pinyin: heard.pinyin, itemId: row.item.wordIds?.[0] })} />
                        </div>
                      )}
                    </div>
                  </div>
                ) : row.item.meaning ? (
                  <p className="mt-2 text-sm text-muted">{row.item.meaning[locale]} · {row.item.charPinyin}</p>
                ) : null}
                <div className="mt-2 text-sm">
                  <span className="font-semibold">{t("exam.yourAnswer")}: </span>
                  {row.written?.value
                    ? <span lang="zh-CN">{row.written.value} <span className="text-muted">({t(row.written.method === "ime" ? "exam.writtenMethodIme" : "exam.writtenMethodStroke")})</span></span>
                    : t("exam.noAnswer")}
                </div>
                {targetChar ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                    {!row.correct ? (
                      <span>
                        <span className="font-semibold">{t("exam.correctAnswer")}: </span>
                        <span lang="zh-CN" className="font-medium">{targetChar}</span>
                        {row.item.charPinyin ? <span className="ml-1 text-muted">({row.item.charPinyin})</span> : null}
                      </span>
                    ) : null}
                    <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: targetChar, pinyin: row.item.charPinyin, itemId: row.item.wordIds?.[0] })} />
                  </div>
                ) : null}
              </li>
            );
          }
          const mine = row.picked === undefined ? undefined : row.choices[row.picked];
          const rightChoice = row.choices[row.item.answer];
          const rightLookup = rightChoice && "reveal" in rightChoice
            ? { hanzi: rightChoice.reveal.hanzi, pinyin: rightChoice.reveal.pinyin, itemId: row.item.wordIds?.[0] }
            : rightChoice && "hanzi" in rightChoice
              ? { hanzi: rightChoice.hanzi, pinyin: rightChoice.pinyin }
              : null;
          return (
            <li key={row.index} className="rounded-xl border border-line p-3" data-review-row>
              <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                {row.correct ? <Check size={16} className="text-success" aria-hidden /> : <X size={16} className="text-danger" aria-hidden />}
                {t("exam.position", { current: row.position, total: rows.length })} · {t(`exam.${row.type}`)}
              </p>
              {heard ? (
                <div className="mt-2 flex items-start gap-3" lang="zh-CN">
                  <SpeechButton text={heard.hanzi} />
                  <div className="min-w-0 flex-1">
                    {heard.tokens?.length ? (
                      <>
                        <TokenLine tokens={heard.tokens} size="sentence" />
                        {heard.pinyin ? <p className="mt-0.5 text-sm text-muted">{heard.pinyin}</p> : null}
                      </>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="block text-xl">{heard.hanzi}</span>
                          <span className="block text-sm text-muted">{heard.pinyin}</span>
                        </div>
                        <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: heard.hanzi, pinyin: heard.pinyin, itemId: row.item.wordIds?.[0] })} />
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
              <div className="mt-2 text-sm"><span className="font-semibold">{t("exam.yourAnswer")}: </span>{mine ? <RevealedChoice choice={mine} locale={locale} /> : t("exam.noAnswer")}</div>
              {row.correct ? null : (
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div><span className="font-semibold">{t("exam.correctAnswer")}: </span>{rightChoice ? <RevealedChoice choice={rightChoice} locale={locale} /> : null}</div>
                  {rightLookup ? <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup(rightLookup)} /> : null}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
    </section>
  );
}
