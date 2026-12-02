"use client";

import { Mic, MicOff, Play, Square, Volume2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { examRecommendations } from "@/lib/exam";
import { useT } from "@/lib/i18n";
import { oralCounts, oralRubricKeys, scoreOralExam, type OralAnswer, type OralExam } from "@/lib/oral";
import { summarizePitchContour, type PitchContourSummary } from "@/lib/pitch";
import { useProgress } from "@/lib/progress";

function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function OralPlayer({
  exam,
  onComplete,
  onExit,
}: {
  exam: OralExam;
  onComplete: (score: ReturnType<typeof scoreOralExam>) => void;
  onExit: () => void;
}) {
  const t = useT();
  const { locale } = useProgress();
  const counts = oralCounts(exam);

  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [micMode, setMicMode] = useState<"mic" | "self">("mic");
  const [micDenied, setMicDenied] = useState(false);
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<"prep" | "speak" | "review">("speak");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [analyzePitch, setAnalyzePitch] = useState(true);
  const [pitchSummary, setPitchSummary] = useState<PitchContourSummary | null>(null);
  const [criteria, setCriteria] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [answers, setAnswers] = useState<Record<string, OralAnswer>>({});

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finishedRef = useRef(false);
  const analyzePitchRef = useRef(analyzePitch);
  useEffect(() => {
    analyzePitchRef.current = analyzePitch;
  }, [analyzePitch]);

  const item = exam.items[index];

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    };
  }, [recordingUrl]);

  useEffect(() => {
    if (phase !== "play" || !item) return;
    if (stage === "review") return;
    if (stage === "speak" && micMode === "mic" && !recording) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (stage === "prep") {
            setStage("speak");
            return item.recordSeconds;
          }
          if (stage === "speak" && recording && recorderRef.current?.state === "recording") {
            recorderRef.current.stop();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, item, stage, micMode, recording, secondsLeft]);

  function resetItemUi(targetIndex: number) {
    const nextItem = exam.items[targetIndex];
    if (!nextItem) return;
    setRecording(false);
    setRecordingUrl(null);
    setPitchSummary(null);
    setCriteria([false, false, false]);
    if (nextItem.prepSeconds && nextItem.prepSeconds > 0) {
      setStage("prep");
      setSecondsLeft(nextItem.prepSeconds);
    } else {
      setStage("speak");
      setSecondsLeft(nextItem.recordSeconds);
    }
  }

  async function requestMicAndStart() {
    setMicDenied(false);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicDenied(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicMode("mic");
      setPhase("play");
      setIndex(0);
      resetItemUi(0);
    } catch {
      setMicDenied(true);
    }
  }

  function startWithoutMic() {
    setMicMode("self");
    setPhase("play");
    setIndex(0);
    resetItemUi(0);
  }

  async function runPitchAnalysis(blob: Blob) {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      try {
        const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
        const channel = buffer.getChannelData(0);
        setPitchSummary(summarizePitchContour(channel, buffer.sampleRate));
      } finally {
        await ctx.close();
      }
    } catch {
      setPitchSummary(null);
    }
  }

  function startRecording() {
    if (!item || !streamRef.current || typeof MediaRecorder === "undefined") return;
    chunksRef.current = [];
    setPitchSummary(null);
    setRecordingUrl(null);
    const recorder = new MediaRecorder(streamRef.current);
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
      const url = URL.createObjectURL(blob);
      setRecordingUrl(url);
      setRecording(false);
      setStage("review");
      if (analyzePitchRef.current && blob.size > 0) {
        void runPitchAnalysis(blob);
      }
    };
    setRecording(true);
    setSecondsLeft(item.recordSeconds);
    recorder.start();
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  function submitItem(passed: boolean) {
    if (!item) return;
    const nextAnswers: Record<string, OralAnswer> = {
      ...answers,
      [item.id]: { itemId: item.id, method: micMode, criteria, passed },
    };
    setAnswers(nextAnswers);
    if (index + 1 >= exam.items.length) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setPhase("done");
      if (!finishedRef.current) {
        finishedRef.current = true;
        onComplete(scoreOralExam(exam, nextAnswers));
      }
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    resetItemUi(nextIdx);
  }

  const score = phase === "done" ? scoreOralExam(exam, answers) : null;
  const recommendations = score ? examRecommendations(score.missed, score.missedGrammar) : [];

  return (
    <main className="mx-auto max-w-3xl px-5 py-6">
      <button type="button" className="btn-ghost" onClick={onExit}>
        {t("lesson.back")}
      </button>
      <h1 className="mt-3 text-3xl font-bold">{exam.title[locale]}</h1>

      {phase === "intro" ? (
        <section className="mt-5 space-y-4 rounded-2xl bg-surface p-5 shadow-card">
          <p>{t("oral.intro", { repeat: counts.repeat, describe: counts.describe, respond: counts.respond, minutes: exam.estimatedMinutes })}</p>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={analyzePitch}
              onChange={(event) => setAnalyzePitch(event.target.checked)}
              className="h-4 w-4 accent-secondary"
            />
            <span>{t("oral.pitchToggle")}</span>
          </label>
          {micDenied ? (
            <p role="status" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
              {t("oral.micDenied")}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={requestMicAndStart}>
              <Mic size={18} aria-hidden />
              {t("oral.allowMic")}
            </button>
            <button type="button" className="btn-ghost inline-flex items-center gap-2" onClick={startWithoutMic}>
              <MicOff size={18} aria-hidden />
              {t("oral.practiceWithoutMic")}
            </button>
          </div>
        </section>
      ) : null}

      {phase === "play" && item ? (
        <section className="mt-5 space-y-4 rounded-2xl bg-surface p-5 shadow-card" key={item.id}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <span>{t("oral.position", { current: index + 1, total: exam.items.length })}</span>
            <span>{t(`oral.part.${item.part}`, { seconds: item.recordSeconds })}</span>
          </div>

          {micMode === "self" ? (
            <p className="rounded-xl bg-paper-sunken px-3 py-2 text-sm text-muted">{t("oral.noMicNote")}</p>
          ) : null}

          {item.part === "repeat" && item.transcript ? (
            <div className="rounded-xl bg-paper-sunken p-4">
              <p className="mb-2 text-sm font-semibold text-muted">{t("oral.listenModel")}</p>
              <SpeechButton text={item.transcript.hanzi} />
            </div>
          ) : null}

          {item.part === "describe" ? (
            <div className="rounded-xl bg-paper-sunken p-4 text-center">
              <p className="text-4xl leading-none" aria-hidden>{item.picture}</p>
              {item.sceneHint ? <p className="mt-2 text-base text-muted">{item.sceneHint[locale]}</p> : null}
              {item.keywords?.length ? (
                <p className="mt-2 text-sm text-muted">
                  {t("oral.keywords")}: <span lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-base text-ink">{item.keywords.join(" · ")}</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {item.part === "respond" && item.question ? (
            <div className="rounded-xl bg-paper-sunken p-4">
              <div className="flex items-center gap-3">
                <SpeechButton text={item.question.hanzi} />
                <p lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-xl font-medium">
                  {item.question.hanzi}
                </p>
              </div>
            </div>
          ) : null}

          {stage === "prep" ? (
            <div className="space-y-3 rounded-xl border border-line p-4">
              <p className="text-lg font-semibold tabular-nums">{t("oral.prepPhase", { duration: clock(secondsLeft) })}</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setStage("speak");
                  setSecondsLeft(item.recordSeconds);
                }}
              >
                {t("oral.respondNow")}
              </button>
            </div>
          ) : null}

          {stage === "speak" ? (
            <div className="space-y-3">
              {micMode === "mic" ? (
                recording ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-base font-semibold tabular-nums text-danger">
                      {t("oral.recording", { seconds: secondsLeft })}
                    </span>
                    <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={stopRecording}>
                      <Square size={16} aria-hidden />
                      {t("oral.stopRecord")}
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn-primary inline-flex items-center gap-2" onClick={startRecording}>
                    <Mic size={18} aria-hidden />
                    {t("oral.record", { seconds: item.recordSeconds })}
                  </button>
                )
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-base font-semibold tabular-nums text-muted">{clock(secondsLeft)}</span>
                  <button type="button" className="btn-primary" onClick={() => setStage("review")}>
                    {t("oral.selfDone")}
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {stage === "review" ? (
            <div className="space-y-4">
              {recordingUrl ? (
                <div className="rounded-xl border border-line p-3">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                    <Play size={16} aria-hidden />
                    {t("oral.playMine")}
                  </p>
                  <audio controls src={recordingUrl} className="w-full" />
                  {analyzePitch ? (
                    pitchSummary && pitchSummary.meanHz !== null ? (
                      <p className="mt-2 text-sm text-muted">
                        {t("oral.pitchStats", {
                          min: Math.round(pitchSummary.minHz ?? 0),
                          max: Math.round(pitchSummary.maxHz ?? 0),
                          mean: Math.round(pitchSummary.meanHz),
                          trend: t(`oral.trend.${pitchSummary.trend}`),
                        })}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-muted">{t("oral.pitchNoVoice")}</p>
                    )
                  ) : null}
                </div>
              ) : null}

              {(item.model ?? item.transcript) ? (
                <div className="rounded-xl bg-paper-sunken p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("oral.modelAnswer")}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <Volume2 size={18} className="shrink-0 text-secondary" aria-hidden />
                    <p lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-xl">
                      {(item.model ?? item.transcript)!.hanzi}
                    </p>
                    <SpeechButton text={(item.model ?? item.transcript)!.hanzi} />
                  </div>
                </div>
              ) : null}

              <div className="rounded-xl border border-line p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("oral.rubricTitle")}</p>
                <ul className="mt-2 space-y-2">
                  {oralRubricKeys(item.part).map((key, idx) => (
                    <li key={key}>
                      <label className="flex cursor-pointer items-center gap-2 text-base">
                        <input
                          type="checkbox"
                          checked={criteria[idx]}
                          onChange={(event) => {
                            const next: [boolean, boolean, boolean] = [...criteria] as [boolean, boolean, boolean];
                            next[idx] = event.target.checked;
                            setCriteria(next);
                          }}
                          className="h-4 w-4 accent-secondary"
                        />
                        <span>{t(key)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!criteria.every(Boolean)}
                    onClick={() => submitItem(true)}
                  >
                    {t("oral.submitPass")}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => submitItem(false)}>
                    {t("oral.submitPractice")}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {phase === "done" && score ? (
        <section className="mt-5 space-y-4 rounded-2xl bg-surface p-5 shadow-card" role="status">
          <h2 className="text-xl font-semibold">{t("exam.results")}</h2>
          <p className="text-2xl font-bold">
            {score.passed} / {score.total} · {Math.round(score.ratio * 100)}%
          </p>
          <p className="text-muted">{t("oral.summaryEstimate", { score: score.estimatedScore })}</p>
          <dl className="grid grid-cols-3 gap-2">
            {(["repeat", "describe", "respond"] as const).map((part) => (
              <div key={part}>
                <dt className="text-sm text-muted">{t(`oral.partLabel.${part}`)}</dt>
                <dd className="font-semibold">
                  {score.byPart[part].passed} / {score.byPart[part].total}
                </dd>
              </div>
            ))}
          </dl>
          {recommendations.length ? (
            <div className="rounded-xl bg-paper-sunken p-3">
              <p className="text-sm font-semibold">{t("exam.recommendations")}</p>
              <ul className="mt-1.5 flex flex-wrap gap-2">
                {recommendations.map((rec) => (
                  <li key={rec.unitId}>
                    <Link href={rec.href} className="inline-flex rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-secondary-strong">
                      {t("exam.reviewUnit", { order: rec.order, title: rec.title[locale] })}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <button type="button" className="btn-primary" onClick={onExit}>
            {t("lesson.back")}
          </button>
        </section>
      ) : null}
    </main>
  );
}
