"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { withHanzi } from "@/components/Hanzi";
import { LoadingRows } from "@/components/LoadingRows";
import { SpeechButton } from "@/components/SpeechButton";
import { Card, ProgressBar } from "@/components/ui";
import { getLearnable, trackById } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { knownPrefix, PER_UNIT, placementQuestions, unitKnown } from "@/lib/placement";
import { useProgress } from "@/lib/progress";
import type { LessonRating } from "@/lib/srs";
import { assignIfOffline } from "@/lib/warm-shell";

/**
 * Placement: four meaning questions per unit, in course order. Three right
 * moves on to the next unit; fewer stops the test. Known units are marked done.
 */
export default function PlacementPage() {
  const { ready } = useProgress();
  if (!ready) return <LoadingRows />;
  return <Placement />;
}

function Placement() {
  const t = useT();
  const router = useRouter();
  const { track, locale, passUnits, pinyinFor } = useProgress();
  const units = useMemo(() => trackById(track)?.levels[0]?.units ?? [], [track]);
  const [unitIndex, setUnitIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [ratings, setRatings] = useState<LessonRating[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const unit = units[unitIndex];
  const questions = useMemo(() => (unit ? placementQuestions(unit, units.slice(0, unitIndex)) : []), [unit, units, unitIndex]);
  const question = questions[questionIndex];

  function go(href: string) {
    if (!assignIfOffline(href)) router.push(href);
  }

  if (finished || !unit || !question) {
    const known = knownPrefix(units, scores);
    const start = units[known.length];
    return (
      <main className="animate-enter flex min-h-full flex-col px-5 py-8">
        <h1 className="text-3xl font-bold">{t("placement.resultTitle")}</h1>
        <p className="mt-2 text-lg">{known.length ? t("placement.resultKnown", { count: known.length }) : t("placement.resultNew")}</p>
        {start ? (
          <Card className="mt-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("placement.startAt")}</p>
            <p className="mt-1 text-xl font-bold">
              {start.icon} {start.title[locale]}
            </p>
          </Card>
        ) : null}
        <div className="mt-auto flex flex-col gap-3 pt-8">
          {known.length ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                passUnits(known, `placement:${track}`, ratings);
                go(start ? `/app/unit/${start.id}` : "/app/learn");
              }}
            >
              {t("placement.apply")}
            </button>
          ) : null}
          <button type="button" className={known.length ? "btn-ghost" : "btn-primary"} onClick={() => go("/app/learn")}>
            {t(known.length ? "placement.fromStart" : "placement.toLearn")}
          </button>
        </div>
      </main>
    );
  }

  const item = getLearnable(question.itemId);
  const answered = picked !== null;
  function answer(id: string | null) {
    if (answered) return;
    const ok = id === question.itemId;
    setPicked(id ?? "");
    setRatings((rows) => [...rows, { itemId: question.itemId, rating: ok ? 3 : 1 }]);
    const score = (scores[unit.id] ?? 0) + (ok ? 1 : 0);
    setScores((rows) => ({ ...rows, [unit.id]: score }));
    window.setTimeout(() => {
      setPicked(null);
      const wrongSoFar = questionIndex + 1 - score;
      // Stop early once the unit can no longer reach the bar.
      const cannotPass = wrongSoFar > PER_UNIT - 3;
      if (questionIndex + 1 < questions.length && !cannotPass) {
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

  return (
    <main className="flex min-h-full flex-col px-5 py-4">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("placement.stop")} onClick={() => setFinished(true)}>
          <X size={22} aria-hidden />
        </button>
        <ProgressBar value={unitIndex} max={units.length} label={t("placement.progress", { unit: unitIndex + 1, total: units.length })} />
        <p className="shrink-0 text-sm font-semibold tabular-nums text-muted">{t("placement.progress", { unit: unitIndex + 1, total: units.length })}</p>
      </div>
      <p className="text-sm text-muted">{t("placement.title")} · {unit.title[locale]}</p>
      <p className="mt-4 text-center text-base font-semibold">{t("prompt.meaning")}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        <p className="font-[family-name:var(--font-hanzi)] text-[64px] font-medium leading-none">{item?.hanzi}</p>
        {item ? <SpeechButton text={item.hanzi} /> : null}
      </div>
      {item && pinyinFor(item.id) ? <p className="mt-2 text-center text-lg text-muted">{item.pinyin}</p> : null}
      <div className="choice-grid">
        {question.options.map((id) => {
          const mark = !answered ? "" : id === question.itemId ? "border-success" : picked === id ? "border-danger" : "border-line";
          return (
            <button key={id} type="button" disabled={answered} className={`select-ease flex min-h-12 items-center justify-between rounded-xl border-2 bg-surface px-4 py-3 text-left text-base font-semibold ${mark || "border-line"}`} onClick={() => answer(id)}>
              {withHanzi(getLearnable(id)?.gloss[locale] ?? id)}
              {answered && id === question.itemId ? <Check size={18} className="text-success" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      <button type="button" className="btn-ghost mt-auto" disabled={answered} onClick={() => answer(null)}>
        {t("type.dontKnow")}
      </button>
      <p className="sr-only" aria-live="polite">
        {answered ? (picked === question.itemId ? t("lesson.correct") : `${t("lesson.wrong")}: ${item?.gloss[locale] ?? ""}`) : ""}
      </p>
    </main>
  );
}
