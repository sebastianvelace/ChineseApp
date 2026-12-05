"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { StackedBar } from "@/components/HskRing";
import { LoadingRows } from "@/components/LoadingRows";
import { MasteryChip } from "@/components/MasteryBadge";
import { Speakable } from "@/components/SpeechButton";
import { getLearnable, trackById } from "@/lib/content";
import { hskProgress, publishedHskLevels, type HskWordProgress } from "@/lib/hsk-progress";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";
import { BackLink } from "@/components/BackLink";

export default function HskProgressPage() {
  const { level: param } = useParams<{ level: string }>();
  const level = Number(param);
  const { ready, state, track, locale } = useProgress();
  const t = useT();
  const progress = useMemo(() => hskProgress(state, level), [state, level]);
  if (!ready) return <LoadingRows />;
  const available = publishedHskLevels.includes(level);
  const trackTitle = trackById(track)?.title[locale];
  const { mastered, total, learned, inReview, unseen } = progress;

  return (
    <main className="px-5 py-6">
      <BackLink href="/app/learn" />
      {available ? <>
        <h1 className="mt-3 text-3xl font-bold">{t("hsk.title", { level })}</h1>
        <p className="mt-2 font-semibold text-muted">{t("hsk.ring", { level, mastered, total })}</p>
        <div className="mt-3"><StackedBar mastered={mastered} learned={learned} total={total} /></div>
        <p className="mt-2 text-sm text-muted">{t("hsk.breakdown", { learned, inReview, unseen })}</p>
        {progress.units.length > 0 ? <section className="mt-6" aria-labelledby="hsk-units">
          <h2 id="hsk-units" className="text-xl font-bold">{t("hsk.units", { track: trackTitle ?? "" })}</h2>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl bg-surface shadow-card">
            {progress.units.map((unit) => {
              const label = t("hsk.unitStats", { mastered: unit.mastered, learned: unit.learned, total: unit.total });
              return (
                <li key={unit.id}>
                  <details className="group px-4">
                    <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="truncate font-semibold">{unit.title[locale]}</span>
                          <span className="shrink-0 text-xs font-semibold text-muted tabular-nums">{unit.learned}/{unit.total}</span>
                        </span>
                        <span className="mt-1.5 block"><StackedBar mastered={unit.mastered} learned={unit.learned} total={unit.total} /></span>
                        <span className="sr-only">{label}</span>
                      </span>
                      <ChevronDown size={18} className="shrink-0 text-secondary group-open:rotate-180" aria-hidden />
                    </summary>
                    <PendingWords words={unit.words} />
                  </details>
                </li>
              );
            })}
          </ul>
        </section> : null}
        {progress.earlier.length > 0 ? <section className="mt-6 rounded-2xl bg-surface px-4 pt-3">
          <h2 className="font-semibold">{t("hsk.earlier")}</h2>
          <p className="text-sm text-muted">{t("hsk.earlierHint")}</p>
          <PendingWords words={progress.earlier} />
        </section> : null}
        {progress.unassigned.length > 0 ? <section className="mt-6 rounded-2xl bg-surface px-4 pt-3">
          <h2 className="font-semibold">{t("hsk.unassigned")}</h2>
          <PendingWords words={progress.unassigned} />
        </section> : null}
      </> : <h1 className="mt-3 text-2xl font-bold">{t("hsk.unavailable")}</h1>}
    </main>
  );
}

function PendingWords({ words }: { words: readonly HskWordProgress[] }) {
  const t = useT();
  const { locale, pinyinFor } = useProgress();
  const pending = words.filter(({ learned, mastered }) => !learned || !mastered);
  if (!pending.length) return <p className="pb-3 text-sm text-muted">{t("hsk.complete")}</p>;
  return (
    <ul className="divide-y divide-line border-t border-line">
      {pending.map(({ official, hanzi, wordId, practiceId, lessonId, learned, mastery }, index) => {
        const word = wordId ? getLearnable(wordId) : undefined;
        const practice = learned ? practiceId : undefined;
        const href = practice ? `/app/practice/session?item=${encodeURIComponent(practice)}` : lessonId ? `/app/lesson/${lessonId}` : undefined;
        return (
          <li key={wordId ?? `${official}-${index}`} className="flex items-center justify-between gap-2 py-2">
            <div className="min-w-0 flex-1">
              <p className="font-[family-name:var(--font-hanzi)] text-lg font-semibold">
                <Speakable text={word?.hanzi ?? hanzi} />
                {word && pinyinFor(word.id) ? <span className="ml-2 text-sm font-normal text-muted">{word.pinyin}</span> : null}
              </p>
              {word ? <p className="text-sm text-muted">{word.gloss[locale]}</p> : null}
            </div>
            {learned ? <MasteryChip mastery={mastery} /> : null}
            {href ? <Link href={href} prefetch={false} onClick={(event) => openOffline(event, href)} className="pressable inline-flex min-h-11 shrink-0 items-center rounded-xl px-3 text-sm font-semibold text-secondary-strong hover:bg-secondary-soft"
              aria-label={t(practice ? "hsk.practiceWord" : "hsk.openWordLesson", { word: word?.hanzi ?? hanzi })}>
              {t(practice ? "practice.review" : "hsk.lesson")}
            </Link> : null}
          </li>
        );
      })}
    </ul>
  );
}
