"use client";

import { Check, ChevronRight, Lock, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { withHanzi } from "@/components/Hanzi";
import { Seal } from "@/components/Seal";
import { SpeechButton, VoiceNotice } from "@/components/SpeechButton";
import { Chip, ProgressBar } from "@/components/ui";
import { useT } from "@/lib/i18n";

export type DrillOption = { value: string; label: string; why?: string };
export type DrillQuestion = {
  key: string;
  /** What to do, e.g. "Which tone do you hear?" */
  instruction: string;
  /** What to look at: a character, a sentence with a gap… */
  body?: React.ReactNode;
  /** Mandarin text to play; plays once on show when autoplay is set. */
  speak?: string;
  pronunciation?: string;
  /** Optional pronunciation withheld until the learner answers. */
  answerSpeak?: string;
  autoplay?: boolean;
  /** Multiple choice. Omit and give `check` for a typed answer. */
  options?: DrillOption[];
  answer: string;
  check?: (typed: string) => { ok: boolean; note?: string; empty?: boolean };
  /** Shown after answering: why the right answer is right. */
  explain?: string;
  /** The right answer in full, e.g. "马 · mǎ". */
  reveal?: string;
};

/**
 * Short practice round: one question at a time, feedback that explains the
 * answer (and why a chosen wrong option is wrong), then a score.
 */
export function Drill({ title, questions, onExit, onFinish, onAgain }: { title: string; questions: DrillQuestion[]; onExit: () => void; onFinish?: (correct: number, total: number) => void; onAgain?: () => void }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<{ ok: boolean; note?: string } | null>(null);
  const [correct, setCorrect] = useState(0);
  const question = questions[index];

  if (!question) {
    return (
      <main className="animate-enter flex min-h-full flex-col px-5 py-8">
        <h1 className="text-3xl font-bold">{t("drill.doneTitle")}</h1>
        <p className="mt-2 text-lg">{t("drill.score", { correct, total: questions.length })}</p>
        <div className="mt-4">
          <ProgressBar value={correct} max={questions.length} label={t("drill.score", { correct, total: questions.length })} />
        </div>
        <p className="mt-4 text-muted">{t(correct / Math.max(1, questions.length) >= 0.8 ? "drill.great" : "drill.keepGoing")}</p>
        <div className="mt-auto flex flex-col gap-3 pt-8">
          {onAgain ? (
            <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" onClick={onAgain}>
              <RotateCcw size={18} aria-hidden /> {t("drill.again")}
            </button>
          ) : null}
          <button type="button" className={onAgain ? "btn-ghost" : "btn-primary"} onClick={onExit}>
            {t("talk.done")}
          </button>
        </div>
      </main>
    );
  }

  function settle(ok: boolean, note?: string) {
    setResult({ ok, note });
    if (ok) setCorrect((n) => n + 1);
  }

  function next() {
    const last = index + 1 >= questions.length;
    if (last) onFinish?.(correct, questions.length);
    setIndex(index + 1);
    setPicked(null);
    setTyped("");
    setResult(null);
  }

  const chosen = question.options?.find((option) => option.value === picked);
  const answerSpeech = question.answerSpeak ?? question.speak;
  return (
    <main className="flex min-h-full flex-col px-5 py-4">
      <div className="mb-3 flex items-center gap-3">
        <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("lesson.leave")} onClick={onExit}>
          <X size={22} aria-hidden />
        </button>
        <ProgressBar value={index} max={questions.length} label={t("drill.progress", { done: index, total: questions.length })} />
        <p className="shrink-0 text-sm font-semibold tabular-nums text-muted">
          {index}/{questions.length}
        </p>
      </div>
      <p className="text-sm text-muted">{title}</p>
      {question.speak ? <VoiceNotice text={question.speak} /> : null}
      <p className="mt-3 text-center text-base font-semibold">{question.instruction}</p>
      {question.speak ? (
        <div className="mt-3 flex justify-center">
          <SpeechButton key={question.key} text={question.speak} pronunciation={question.pronunciation} autoPlay={question.autoplay} large />
        </div>
      ) : null}
      {question.body ? <div className="mt-3 text-center">{question.body}</div> : null}

      {question.options ? (
        <div className="choice-grid">
          {question.options.map((option) => {
            const mark = !result ? (picked === option.value ? "border-secondary" : "border-line") : option.value === question.answer ? "border-success" : picked === option.value ? "border-danger" : "border-line";
            return (
              <button key={option.value} type="button" aria-pressed={picked === option.value} disabled={!!result} className={`select-ease min-h-12 rounded-xl border-2 bg-surface px-4 py-3 text-left text-base font-semibold ${mark} ${result && picked === option.value && option.value !== question.answer ? "shake" : ""}`} onClick={() => setPicked(option.value)}>
                {withHanzi(option.label)}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (result) return next();
            const outcome = question.check?.(typed);
            if (!outcome || outcome.empty) return;
            settle(outcome.ok, outcome.note);
          }}
        >
          <input
            key={question.key}
            aria-label={question.instruction}
            className={`w-full rounded-xl border-2 bg-surface px-4 py-3 text-lg font-semibold outline-none ${result ? (result.ok ? "border-success" : "border-danger") : "border-line focus:border-secondary"}`}
            value={typed}
            readOnly={!!result}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) => setTyped(event.target.value)}
          />
          <button type="submit" className="sr-only" tabIndex={-1}>
            {t("lesson.check")}
          </button>
        </form>
      )}

      {result ? (
        <div className="animate-feedback mt-4 rounded-2xl bg-surface px-4 py-3" role="status" aria-live="polite">
          <p className={`flex items-center gap-2 font-semibold ${result.ok ? "text-success" : "text-danger"}`}>
            {result.ok ? <Check size={18} aria-hidden /> : null}
            {result.ok ? t("lesson.correct") : t("lesson.wrong")}
            {question.reveal ? <span className="font-[family-name:var(--font-hanzi)] text-ink"> · {question.reveal}</span> : null}
            {answerSpeech ? <SpeechButton key={`${question.key}:again`} text={answerSpeech} pronunciation={question.answerSpeak ? undefined : question.pronunciation} /> : null}
          </p>
          {!result.ok && chosen?.why ? <p className="mt-1 text-base text-muted">{withHanzi(chosen.why)}</p> : null}
          {result.note ? <p className="mt-1 text-base text-muted">{result.note}</p> : null}
          {question.explain ? <p className="mt-1 text-base">{withHanzi(question.explain)}</p> : null}
        </div>
      ) : null}

      <div className="mt-auto pt-6">
        {result ? (
          <button type="button" className="btn-primary" onClick={next}>
            {t("lesson.continue")}
          </button>
        ) : question.options ? (
          <button type="button" className="btn-primary" disabled={!picked} onClick={() => settle(picked === question.answer)}>
            {t("lesson.check")}
          </button>
        ) : (
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" className="min-h-12 rounded-xl border-2 border-line bg-surface px-4 font-semibold text-muted" onClick={() => settle(false)}>
              {t("type.dontKnow")}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!typed.trim()}
              onClick={() => {
                const outcome = question.check?.(typed);
                if (outcome && !outcome.empty) settle(outcome.ok, outcome.note);
              }}
            >
              {t("lesson.check")}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

/** Section card used on hub pages. */
/** A tappable card for a hub: optional seal on the left, a chevron (or a lock) on the right. */
export function HubCard({ title, body, tag, href, onClick, done, seal, locked }: { title: string; body: string; tag?: string; href: string; onClick?: (event: React.MouseEvent) => void; done?: boolean; seal?: string; locked?: boolean }) {
  return (
    <Link href={href} onClick={onClick} className={`pressable lift flex h-full items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-card ${locked ? "opacity-75" : ""}`}>
      {seal ? <Seal char={seal} tone={locked ? "muted" : done ? "stamp" : "line"} /> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        {tag || done ? (
          <span className="mb-2 flex items-center gap-2">
            {tag ? <Chip tone="accent">{tag}</Chip> : null}
            {done ? <Check size={16} className="text-success" aria-hidden /> : null}
          </span>
        ) : null}
        <span className="text-lg leading-snug font-bold">{title}</span>
        <span className="mt-1 text-sm text-muted">{body}</span>
      </span>
      <span className="shrink-0 text-muted" aria-hidden>
        {locked ? <Lock size={18} /> : <ChevronRight size={20} className="nudge" />}
      </span>
    </Link>
  );
}
