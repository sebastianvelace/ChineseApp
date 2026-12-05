"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Drill, type DrillQuestion } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { VoiceNotice } from "@/components/SpeechButton";
import { StrokePad } from "@/components/StrokePad";
import { ProgressBar } from "@/components/ui";
import { characterQuestions, characterTraceRound, seenCharacters } from "@/lib/character-review";
import type { CharacterCue } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { hasStroke } from "@/lib/stroke-pack";
import { assignIfOffline } from "@/lib/warm-shell";
import { BackLink } from "@/components/BackLink";
import { Seal } from "@/components/Seal";
import { ChevronRight } from "lucide-react";

export default function CharacterReviewPage() {
  const t = useT();
  const router = useRouter();
  const { ready, seen, locale } = useProgress();
  const [mode, setMode] = useState<"recognize" | "trace" | null>(null);
  const [round, setRound] = useState(0);
  if (!ready) return <LoadingRows />;

  const cues = seenCharacters(seen);
  const seed = `characters:${round}`;
  const recognition = characterQuestions(cues, locale, seed);
  const traces = characterTraceRound(cues.filter(({ char }) => hasStroke(char)), seed);
  const title = t("characters.title");
  const back = () => { if (!assignIfOffline("/app/practice")) router.push("/app/practice"); };
  const again = () => setRound((current) => current + 1);
  const menu = () => setMode(null);

  function cueLabel(cue: CharacterCue) {
    const meaning = cue.context ? t("characters.contextMeaning", { meaning: cue.gloss[locale] }) : cue.gloss[locale];
    return `${cue.pinyin} · ${meaning}`;
  }

  if (mode === "recognize" && recognition.length) {
    const questions: DrillQuestion[] = recognition.map(({ cue, fromHanzi, choices }) => ({
      key: cue.char,
      instruction: t(fromHanzi ? "characters.findReading" : "characters.findHanzi"),
      body: fromHanzi
        ? <span lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-6xl font-medium">{cue.char}</span>
        : <span className="text-lg font-semibold">{cueLabel(cue)}</span>,
      speak: fromHanzi ? undefined : cue.context ?? cue.char,
      answerSpeak: cue.context ?? cue.char,
      options: choices.map((choice) => ({ value: choice.char, label: fromHanzi ? cueLabel(choice) : choice.char })),
      answer: cue.char,
      reveal: `${cue.char} · ${cueLabel(cue)}`,
      explain: cue.context ? t("stroke.context", { word: cue.context, meaning: cue.gloss[locale] }) : undefined,
    }));
    return <Drill key={seed} title={title} questions={questions} onExit={menu} onAgain={again} />;
  }
  if (mode === "trace" && traces.length) return <TraceRound key={seed} cues={traces} onExit={menu} onAgain={again} />;

  return (
    <main className="px-5 py-6">
      <BackLink onClick={back} />
      <h1 className="mt-4 text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{t(cues.length ? "characters.intro" : "characters.empty")}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {recognition.length ? <ModeCard seal="认" title={t("characters.recognize")} body={t("characters.recognizeBody")} onClick={() => setMode("recognize")} /> : null}
        {traces.length ? <ModeCard seal="写" title={t("characters.trace")} body={t("characters.traceBody")} onClick={() => setMode("trace")} /> : null}
      </div>
      {cues.length > 0 && recognition.length === 0 ? <p className="mt-4 text-sm text-muted">{t("characters.needsChoices")}</p> : null}
    </main>
  );
}

function TraceRound({ cues, onExit, onAgain }: { cues: readonly (CharacterCue & { itemId: string })[]; onExit: () => void; onAgain: () => void }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<"drawn" | "skipped" | null>(null);
  const cue = cues[index];
  return (
    <main className="px-5 py-6">
      <BackLink onClick={onExit} />
      <h1 className="mt-3 text-xl font-bold">{t("characters.trace")}</h1>
      <div className="my-4">
        <ProgressBar value={index} max={cues.length} label={t("drill.progress", { done: index, total: cues.length })} />
      </div>
      {cue ? <>
        <VoiceNotice />
        <StrokePad key={cue.char} char={cue.char} itemId={cue.itemId} disabled={!!result} onResult={(ok) => setResult(ok ? "drawn" : "skipped")} />
        {result ? <>
          <p role="status" className="mt-2 text-center text-sm text-muted">{t(result === "drawn" ? "characters.traced" : "characters.skipped")}</p>
          <button type="button" className="btn-primary mt-3" onClick={() => { setResult(null); setIndex((current) => current + 1); }}>{t("lesson.continue")}</button>
        </> : null}
      </> : <>
        <h2 className="mt-4 text-2xl font-bold">{t("drill.doneTitle")}</h2>
        <button type="button" className="btn-primary mt-4" onClick={onAgain}>{t("drill.again")}</button>
      </>}
    </main>
  );
}

/** One way to practise, with a line on what it asks of you. */
function ModeCard({ seal, title, body, onClick }: { seal: string; title: string; body: string; onClick: () => void }) {
  return (
    <button type="button" className="pressable lift flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 text-left shadow-card" onClick={onClick}>
      <Seal char={seal} />
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-snug font-bold">{title}</span>
        <span className="mt-1 block text-sm text-muted">{body}</span>
      </span>
      <ChevronRight size={20} className="nudge shrink-0 text-muted" aria-hidden />
    </button>
  );
}
