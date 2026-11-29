"use client";

import { Check, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { advanceExam, answersToPass, examItems, expireExam, reviewExam, scoreExam, startExam, UNIT_EXAM_PASS, type Choice, type Exam, type ExamMode } from "@/lib/exam";
import type { Locale, Localized, MandarinText } from "@/lib/types";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { speakChinese, useChineseVoice } from "@/lib/speech";

function AudioCue({ text, timed }: { text: string; timed: boolean }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
      window.speechSynthesis?.cancel();
    };
  }, []);
  function play(repeats: number) {
    let cue: SpeechSynthesisUtterance | null;
    try {
      cue = speakChinese(text, 0.9);
    } catch {
      cue = null;
    }
    if (!cue) {
      setPlaying(false);
      setFailed(true);
      return;
    }
    cue.onend = () => {
      if (!mounted.current) return;
      if (repeats > 1) {
        timer.current = window.setTimeout(() => play(repeats - 1), 400);
      } else {
        setPlaying(false);
        setPlayed(true);
      }
    };
    cue.onerror = () => {
      if (mounted.current) {
        setPlaying(false);
        setFailed(true);
      }
    };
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

function Prompt({ text, blankAt }: { text: MandarinText; blankAt?: number }) {
  if (blankAt === undefined) {
    return <div lang="zh-CN"><p className="text-muted">{text.pinyin}</p><p className="text-2xl font-medium">{text.hanzi}</p></div>;
  }
  const tokens = text.tokens ?? [];
  const blankIndex = tokens.flatMap((token, index) => token.kind === "punct" ? [] : [index])[blankAt];
  return <div lang="zh-CN" className="flex flex-wrap items-end gap-x-2 text-2xl font-medium">
    {tokens.map((token, i) => {
      if (i === blankIndex) return <span key={i}>（　）</span>;
      return <ruby key={i}>{token.text}<rt className="text-sm text-muted">{token.pinyin}</rt></ruby>;
    })}
  </div>;
}

/** One answer option. Listening options in a unit exam are text in the learner's language only. */
function ChoiceView({ choice, locale }: { choice: Choice; locale: Locale }) {
  if ("picture" in choice) return <span className="text-4xl" role="img" aria-label={choice.label[locale]}>{choice.picture}</span>;
  if ("label" in choice) return <span className="text-lg">{choice.label[locale]}</span>;
  return <Prompt text={choice} />;
}

/** The same choice once the exam is over: now the Chinese may be shown. */
function RevealedChoice({ choice, locale }: { choice: Choice; locale: Locale }) {
  if ("label" in choice && "reveal" in choice) {
    return <span><span className="block">{choice.label[locale]}</span><span lang="zh-CN" className="block text-muted">{choice.reveal.hanzi} · {choice.reveal.pinyin}</span></span>;
  }
  return <ChoiceView choice={choice} locale={locale} />;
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
  onComplete: (score: Score, mode: ExamMode) => void;
  onExit: () => void;
}) {
  const t = useT();
  const { locale } = useProgress();
  const voice = useChineseVoice();
  const [attempt, setAttempt] = useState<ReturnType<typeof startExam> | null>(null);
  const [selection, setSelection] = useState<{ cursor: number; choice: number }>();
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [now, setNow] = useState(0);
  const finished = useRef(false);
  const items = examItems(exam);
  const row = attempt ? items[attempt.cursor] : undefined;
  const selected = selection && selection.cursor === attempt?.cursor ? selection.choice : undefined;
  const score = attempt?.phase === "finished" ? scoreExam(exam, attempt) : undefined;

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
    onComplete(score, attempt.mode);
  }, [attempt, score, onComplete]);

  function begin(mode: ExamMode) {
    const started = Date.now();
    finished.current = false;
    setNow(started);
    setSelection(undefined);
    setOnlyMistakes(false);
    setAttempt(startExam(exam, mode, started));
  }
  function next() {
    setAttempt((current) => current ? advanceExam(exam, current, Date.now(), selected) : current);
    setSelection(undefined);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-6">
      <button type="button" className="btn-ghost" onClick={onExit}>{t("lesson.back")}</button>
      <h1 className="mt-3 text-3xl font-bold">{exam.title[locale]}</h1>

      {!attempt ? (
        <div className="mt-5 rounded-2xl bg-surface p-5 shadow-card">
          <p>{t(checkpoint ? "exam.checkpointIntro" : "exam.intro")}</p>
          {voice !== "available" ? <p className="mt-3 text-muted">{t("exam.voice")}</p> : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {!checkpoint ? <button type="button" className="btn-primary" disabled={voice !== "available"} onClick={() => begin("timed")}>{t("exam.timed")}</button> : null}
            <button type="button" className={checkpoint ? "btn-primary" : "btn-ghost"} disabled={voice !== "available"} onClick={() => begin("practice")}>{t(checkpoint ? "exam.beginCheckpoint" : "exam.practice")}</button>
            <button type="button" className="btn-ghost" onClick={() => begin("reading")}>{t("exam.readingOnly")}</button>
          </div>
        </div>
      ) : null}

      {attempt?.deadline != null ? <p className="mt-3 tabular-nums text-muted">{clockText(attempt.deadline - now)}</p> : null}

      {attempt?.phase === "transfer" ? (
        <section className="mt-5 rounded-2xl bg-surface p-5">
          <h2 className="text-xl font-semibold">{t("exam.transfer")}</h2>
          <button type="button" className="btn-primary mt-4" onClick={next}>{t("exam.startReading")}</button>
        </section>
      ) : null}

      {attempt && row && (attempt.phase === "reading" || attempt.phase === "listening") ? (
        <section className="mt-4" key={attempt.cursor}>
          <p className="text-sm text-muted">{t("exam.position", { current: attempt.cursor + 1, total: items.length })}</p>
          <h2 className="mt-1 text-xl font-semibold">{t(`exam.${row.type}`)}</h2>
          <div className="mt-3 rounded-2xl bg-surface p-4">
            {row.item.transcript ? <AudioCue text={row.item.transcript.hanzi} timed={attempt.mode === "timed"} /> : null}
            {row.item.prompt ? <Prompt text={row.item.prompt} blankAt={row.item.blankAt} /> : null}
            {row.item.question ? <div className="mt-4"><Prompt text={row.item.question} /></div> : null}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="group" aria-label={t("exam.choices")}>
            {row.choices.map((choice, index) => (
              <button key={index} type="button" aria-pressed={selected === index}
                className="flex min-h-16 items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left aria-pressed:border-secondary aria-pressed:bg-secondary-soft"
                onClick={() => setSelection({ cursor: attempt.cursor, choice: index })}>
                <span className="font-semibold text-muted">{String.fromCharCode(65 + index)}</span>
                <ChoiceView choice={choice} locale={locale} />
              </button>
            ))}
          </div>
          <button type="button" className="btn-primary mt-5" disabled={selected === undefined} onClick={next}>{t("lesson.continue")}</button>
        </section>
      ) : null}

      {attempt && score ? (
        <ExamResults exam={exam} attempt={attempt} score={score} locale={locale} checkpoint={checkpoint} passMark={passMark} unlocks={unlocks}
          onlyMistakes={onlyMistakes} onToggleMistakes={() => setOnlyMistakes((value) => !value)} onRetry={() => begin(attempt.mode)} onExit={onExit} />
      ) : null}
    </main>
  );
}

function ExamResults({ exam, attempt, score, locale, checkpoint, passMark, unlocks, onlyMistakes, onToggleMistakes, onRetry, onExit }: {
  exam: Exam;
  attempt: ReturnType<typeof startExam>;
  score: Score;
  locale: Locale;
  checkpoint: boolean;
  passMark: number;
  unlocks?: { order: number; title: Localized } | null;
  onlyMistakes: boolean;
  onToggleMistakes: () => void;
  onRetry: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const rows = reviewExam(exam, attempt);
  const wrong = rows.filter((row) => !row.correct);
  const shown = onlyMistakes ? wrong : rows;
  const graded = checkpoint && attempt.mode !== "reading";
  const passed = score.ratio >= passMark;
  const missing = answersToPass(score.correct, score.total, passMark);
  return (
    <section className="mt-5 rounded-2xl bg-surface p-5">
      <div role="status">
        <h2 className="text-xl font-semibold">{graded ? t(passed ? "exam.passed" : "exam.notPassed") : t("exam.results")}</h2>
        <p className="mt-2 text-2xl font-bold">{score.correct} / {score.total} · {Math.round(score.ratio * 100)}%</p>
        {graded ? <p className="text-muted">{t("exam.passMark", { percent: Math.round(passMark * 100) })}</p> : null}
        {attempt.mode !== "reading" && !checkpoint ? <p className="text-muted">{t("exam.estimated", { score: Math.round(score.ratio * 200) })}</p> : null}
        {graded ? (
          <p className={`mt-3 rounded-xl px-4 py-3 font-semibold ${passed ? "bg-secondary-soft text-secondary-strong" : "bg-paper-sunken"}`} data-exam-unlock>
            {passed ? (unlocks ? t("exam.unlocked", { order: unlocks.order, title: unlocks.title[locale] }) : t("exam.levelDone")) : t("exam.needMore", { count: missing })}
          </p>
        ) : checkpoint ? <p className="mt-3 text-muted">{t("exam.readingNoUnlock")}</p> : null}
        <dl className="mt-3 grid grid-cols-2 gap-2">
          {(["listening", "reading"] as const).map((part) => score.sections[part].total ? (
            <div key={part}>
              <dt>{t(`exam.${part}`)}</dt>
              <dd>{score.sections[part].correct} / {score.sections[part].total}</dd>
            </div>
          ) : null)}
        </dl>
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
          const mine = row.picked === undefined ? undefined : row.choices[row.picked];
          return (
            <li key={row.index} className="rounded-xl border border-line p-3" data-review-row>
              <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                {row.correct ? <Check size={16} className="text-success" aria-hidden /> : <X size={16} className="text-danger" aria-hidden />}
                {t("exam.position", { current: row.index + 1, total: rows.length })} · {t(`exam.${row.type}`)}
              </p>
              {heard ? (
                <div className="mt-2 flex items-center gap-3" lang="zh-CN">
                  <SpeechButton text={heard.hanzi} />
                  <span><span className="block text-xl">{heard.hanzi}</span><span className="block text-sm text-muted">{heard.pinyin}</span></span>
                </div>
              ) : null}
              <p className="mt-2 text-sm"><span className="font-semibold">{t("exam.yourAnswer")}: </span>{mine ? <RevealedChoice choice={mine} locale={locale} /> : t("exam.noAnswer")}</p>
              {row.correct ? null : <p className="mt-1 text-sm"><span className="font-semibold">{t("exam.correctAnswer")}: </span>{row.choices[row.item.answer] ? <RevealedChoice choice={row.choices[row.item.answer]!} locale={locale} /> : null}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
