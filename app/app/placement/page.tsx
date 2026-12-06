"use client";

import { Check, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { withHanzi } from "@/components/Hanzi";
import { LoadingRows } from "@/components/LoadingRows";
import { SpeechButton } from "@/components/SpeechButton";
import { Seal } from "@/components/Seal";
import { Card, ProgressBar } from "@/components/ui";
import { getLearnable, trackById } from "@/lib/content";
import { useT } from "@/lib/i18n";
import {
  knownPrefix,
  LEVEL_GATE_COUNT,
  LEVEL_GATE_PASS,
  levelGatePassed,
  levelGateQuestions,
  optionGloss,
  PER_UNIT,
  placementQuestions,
  placementUnits,
  unitKnown,
} from "@/lib/placement";
import { useProgress } from "@/lib/progress";
import type { LessonRating } from "@/lib/srs";
import { assignIfOffline } from "@/lib/warm-shell";

/**
 * Placement: four meaning questions per unit, in course order (across HSK 1 & HSK 2).
 * With ?level=2 (or the HSK 2 jump shortcut), asks an 8-question HSK 1 gate before placing inside HSK 2.
 */
export default function PlacementPage() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <PlacementGate />
    </Suspense>
  );
}

function PlacementGate() {
  const { ready } = useProgress();
  if (!ready) return <LoadingRows />;
  return <Placement />;
}

function Placement() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLevel = Number(searchParams.get("level") ?? "1") || 1;
  const gateLevel = requestedLevel >= 3 ? 3 : 2;
  const { track, setTrack, locale, passUnits, pinyinFor } = useProgress();
  const effectiveTrack = requestedLevel >= 2 ? "hsk" : track;
  const hskLevels = useMemo(() => trackById(effectiveTrack)?.levels ?? [], [effectiveTrack]);
  const units = useMemo(() => placementUnits(effectiveTrack), [effectiveTrack]);
  const [targetLevel, setTargetLevel] = useState<2 | 3>(gateLevel);
  const gateUnits = useMemo(
    () => hskLevels.filter((level) => (level.hskLevel ?? 1) < targetLevel).flatMap((level) => level.units),
    [hskLevels, targetLevel],
  );
  const targetUnits = useMemo(
    () => hskLevels.filter((level) => (level.hskLevel ?? 1) >= targetLevel).flatMap((level) => level.units),
    [hskLevels, targetLevel],
  );

  const [gateMode, setGateMode] = useState(requestedLevel >= 2 && targetUnits.length > 0);
  const [gateIndex, setGateIndex] = useState(0);
  const [gateCorrect, setGateCorrect] = useState(0);
  const [gatePassed, setGatePassed] = useState(false);
  const [gateFailed, setGateFailed] = useState(false);

  const [unitIndex, setUnitIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [ratings, setRatings] = useState<LessonRating[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [tally, setTally] = useState({ asked: 0, right: 0 });
  // Each visit is a new attempt: other words, other order.
  const [attempt] = useState(() => Math.random().toString(36).slice(2, 8));

  const gateQuestions = useMemo(() => levelGateQuestions(gateUnits, undefined, attempt), [gateUnits, attempt]);
  const unit = units[unitIndex];
  const unitQuestions = useMemo(
    () => (unit ? placementQuestions(unit, units.slice(0, unitIndex), attempt) : []),
    [unit, units, unitIndex, attempt],
  );
  const question = gateMode ? gateQuestions[gateIndex] : unitQuestions[questionIndex];

  function go(href: string) {
    if (!assignIfOffline(href)) router.push(href);
  }

  if (finished || !question || (!gateMode && !unit)) {
    const known = gateFailed
      ? []
      : gatePassed
        ? [...gateUnits, ...knownPrefix(targetUnits, scores)]
        : knownPrefix(units, scores);
    const start = units[known.length];
    const startLevel = start ? hskLevels.find((level) => level.id === start.levelId) : undefined;
    const gateTried = gatePassed || gateFailed;
    const previousLevel = targetLevel - 1;
    return (
      <main className="animate-enter flex min-h-full flex-col px-5 py-8">
        <div className="flex items-center gap-3">
          <Seal char="印" size="lg" tone={known.length ? "stamp" : "line"} />
          <h1 className="text-3xl font-bold">{t("placement.resultTitle")}</h1>
        </div>
        <ul className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface" aria-label={t("placement.scoreLabel")}>
          {gateTried ? (
            <li className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="font-semibold">{t("placement.gateScore", { level: previousLevel })}</span>
              <span className={`flex items-center gap-1.5 font-bold tabular-nums ${gatePassed ? "text-success" : "text-danger"}`}>
                {gatePassed ? <Check size={18} aria-hidden /> : <X size={18} aria-hidden />}
                {gateCorrect}/{gateQuestions.length}
              </span>
            </li>
          ) : null}
          <li className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="font-semibold">{t("placement.answersRight")}</span>
            <span className="font-bold tabular-nums">{tally.right}/{tally.asked}</span>
          </li>
          {!gateFailed ? (
            <li className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="font-semibold">{t("placement.unitsKnown")}</span>
              <span className="font-bold tabular-nums">{known.length}/{units.length}</span>
            </li>
          ) : null}
        </ul>
        <p className="mt-4 text-lg">
          {gateFailed
            ? t(targetLevel === 3 ? "placement.gateFailed3" : "placement.gateFailed")
            : known.length
              ? t("placement.resultKnown", { count: known.length })
              : t("placement.resultNew")}
        </p>
        {start && !gateFailed ? (
          <Card className="mt-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("placement.startAt")}</p>
            <p className="mt-1 text-xl font-bold">
              {startLevel?.hskLevel ? `HSK ${startLevel.hskLevel} · ` : ""}{t("path.unit", { order: start.order })}: {start.title[locale]}
            </p>
          </Card>
        ) : null}
        <div className="mt-auto flex flex-col gap-3 pt-8">
          {known.length ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (effectiveTrack !== track) setTrack(effectiveTrack);
                passUnits(known, `placement:${effectiveTrack}`, ratings);
                go(start ? `/app/unit/${start.id}` : "/app/learn");
              }}
            >
              {t("placement.apply")}
            </button>
          ) : null}
          <button type="button" className={known.length ? "btn-ghost" : "btn-primary"} onClick={() => go("/app/learn")}>
            {t(gateFailed ? "placement.backToLearn" : known.length ? "placement.fromStart" : "placement.toLearn")}
          </button>
        </div>
      </main>
    );
  }

  const item = getLearnable(question.itemId);
  const answered = picked !== null;
  function answer(id: string | null) {
    if (answered || !question) return;
    const ok = id === question.itemId;
    setPicked(id ?? "");
    setTally((now) => ({ asked: now.asked + 1, right: now.right + (ok ? 1 : 0) }));
    setRatings((rows) => [...rows, { itemId: question.itemId, rating: ok ? 3 : 1 }]);

    if (gateMode) {
      const nextScore = gateCorrect + (ok ? 1 : 0);
      setGateCorrect(nextScore);
      window.setTimeout(() => {
        setPicked(null);
        const wrongSoFar = gateIndex + 1 - nextScore;
        const cannotPass = wrongSoFar > LEVEL_GATE_COUNT - LEVEL_GATE_PASS;
        if (gateIndex + 1 < gateQuestions.length && !cannotPass) {
          setGateIndex(gateIndex + 1);
          return;
        }
        if (levelGatePassed(nextScore)) {
          setGatePassed(true);
          setGateMode(false);
          setUnitIndex(gateUnits.length);
          setQuestionIndex(0);
          return;
        }
        setGateFailed(true);
        setFinished(true);
      }, 650);
      return;
    }

    if (!unit) return;
    const score = (scores[unit.id] ?? 0) + (ok ? 1 : 0);
    setScores((rows) => ({ ...rows, [unit.id]: score }));
    window.setTimeout(() => {
      setPicked(null);
      const wrongSoFar = questionIndex + 1 - score;
      // Stop early once the unit can no longer reach the bar.
      const cannotPass = wrongSoFar > PER_UNIT - 3;
      if (questionIndex + 1 < unitQuestions.length && !cannotPass) {
        setQuestionIndex(questionIndex + 1);
        return;
      }
      if (unitKnown(score) && unitIndex + 1 < units.length) {
        setUnitIndex(unitIndex + 1);
        setQuestionIndex(0);
        return;
      }
      setFinished(true);
    }, 650);
  }

  const progressValue = gateMode ? gateIndex : unitIndex;
  const progressMax = gateMode ? gateQuestions.length : units.length;
  const progressText = gateMode
    ? t("placement.gateProgress", { current: gateIndex + 1, total: gateQuestions.length })
    : t("placement.progress", { unit: unitIndex + 1, total: units.length });
  const canJump = !gateMode && effectiveTrack === "hsk" && unitIndex === 0 && questionIndex === 0 && !answered;
  const hasHsk3 = hskLevels.some((level) => level.hskLevel === 3 && level.units.length > 0);

  return (
    <main className="flex min-h-full flex-col px-5 py-4">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("placement.stop")} onClick={() => setFinished(true)}>
          <X size={22} aria-hidden />
        </button>
        <ProgressBar value={progressValue} max={progressMax} label={progressText} />
        <p className="shrink-0 text-sm font-semibold tabular-nums text-muted">{progressText}</p>
      </div>
      <p className="text-sm text-muted">
        {gateMode ? t(targetLevel === 3 ? "placement.gateTitle3" : "placement.gateTitle") : `${t("placement.title")} · ${unit!.title[locale]}`}
      </p>
      <p className="mt-1 text-xs text-muted">{t("placement.howItEnds")}</p>
      {canJump && targetUnits.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <button
            type="button"
            className="text-sm font-semibold text-secondary underline"
            onClick={() => {
              setTargetLevel(2);
              setGateMode(true);
              setGateIndex(0);
              setGateCorrect(0);
            }}
          >
            {t("placement.jumpHsk2")}
          </button>
          {hasHsk3 ? (
            <button
              type="button"
              className="text-sm font-semibold text-secondary underline"
              onClick={() => {
                setTargetLevel(3);
                setGateMode(true);
                setGateIndex(0);
                setGateCorrect(0);
              }}
            >
              {t("placement.jumpHsk3")}
            </button>
          ) : null}
        </div>
      ) : null}
      <p className="mt-4 text-center text-base font-semibold">{t("prompt.meaning")}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        <p className="font-[family-name:var(--font-hanzi)] text-[64px] font-medium leading-none">{item?.hanzi}</p>
        {item ? <SpeechButton text={item.hanzi} pronunciation={item.pinyin} /> : null}
      </div>
      {item && pinyinFor(item.id) ? <p className="mt-2 text-center text-lg text-muted">{item.pinyin}</p> : null}
      <div className="choice-grid">
        {question.options.map((id) => {
          const right = answered && id === question.itemId;
          const wrong = answered && picked === id && !right;
          const mark = right ? "border-success bg-success/15" : wrong ? "border-danger bg-danger/15 shake" : "border-line bg-surface";
          return (
            <button key={id} type="button" disabled={answered} className={`select-ease flex min-h-12 items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-base font-semibold ${mark}`} onClick={() => answer(id)}>
              {withHanzi(optionGloss(getLearnable(id)?.gloss[locale] ?? id))}
              {right ? <Check size={20} strokeWidth={3} className="shrink-0 text-success" aria-hidden /> : wrong ? <X size={20} strokeWidth={3} className="shrink-0 text-danger" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      <div className="mt-auto pt-3">
        <button type="button" className="btn-ghost w-full" disabled={answered} onClick={() => answer(null)}>
          {t("type.dontKnow")}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {answered ? (picked === question.itemId ? t("lesson.correct") : `${t("lesson.wrong")}: ${item?.gloss[locale] ?? ""}`) : ""}
      </p>
    </main>
  );
}
