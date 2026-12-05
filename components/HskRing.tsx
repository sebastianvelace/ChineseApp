"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { GoalRing } from "@/components/ui";
import { hskProgress, publishedHskLevels } from "@/lib/hsk-progress";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

export function HskRings({ className, only }: { className?: string; /** Limit the rings to these levels (Learn shows only the level being studied). */ only?: readonly number[] }) {
  const { state } = useProgress();
  const t = useT();
  const levels = useMemo(() => publishedHskLevels.filter((level) => !only || only.includes(level)).map((level) => ({ level, progress: hskProgress(state, level) })), [state, only]);
  return (
    <div className={className}>
      {levels.map(({ level, progress }) => {
        const href = `/app/progress/${level}`;
        const { mastered, total, learned, inReview, unseen } = progress;
        return (
          <Link key={level} href={href} onClick={(event) => openOffline(event, href)} aria-label={t("hsk.open", { level })}
            className="pressable flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-card focus-visible:outline-2 focus-visible:outline-secondary"
            data-hsk-progress={level}>
            <GoalRing value={mastered} max={total} size={58} label={t("hsk.ring", { level, mastered, total })} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-muted">{t("hsk.title", { level })}</p>
              <p className="mt-0.5 font-bold tabular-nums">{t("hsk.score", { mastered, total, percent: Math.floor(100 * mastered / total) })}</p>
              <p className="mt-1 text-sm text-muted">{t("hsk.breakdown", { learned, inReview, unseen })}</p>
            </div>
            <ChevronRight size={19} className="shrink-0 text-secondary" aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}

/** All HSK levels in one card: a row per level with a two-tone bar (mastered, then learned). Me uses it. */
export function HskSummary({ className = "" }: { className?: string }) {
  const { state } = useProgress();
  const t = useT();
  const levels = useMemo(() => publishedHskLevels.map((level) => ({ level, progress: hskProgress(state, level) })), [state]);
  return (
    <section className={`rounded-[var(--radius-card)] bg-surface p-5 shadow-card ${className}`} aria-labelledby="hsk-summary-title">
      <h2 id="hsk-summary-title" className="font-bold">{t("hsk.summaryTitle")}</h2>
      <ul className="mt-2 divide-y divide-line">
        {levels.map(({ level, progress: { mastered, learned, total } }) => {
          const href = `/app/progress/${level}`;
          return (
            <li key={level}>
              <Link href={href} onClick={(event) => openOffline(event, href)} aria-label={`${t("hsk.open", { level })}: ${t("hsk.rowStats", { mastered, learned, total })}`} className="pressable flex min-h-14 items-center gap-3 py-3" data-hsk-progress={level}>
                <span className="w-14 shrink-0 text-sm font-bold">HSK {level}</span>
                <span className="min-w-0 flex-1">
                  <StackedBar mastered={mastered} learned={learned} total={total} />
                  <span className="mt-1.5 block text-xs text-muted tabular-nums">{t("hsk.rowStats", { mastered, learned, total })}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Mastered in vermilion, the rest of what is learned in a lighter tint, on the quiet track. */
export function StackedBar({ mastered, learned, total }: { mastered: number; learned: number; total: number }) {
  const pct = (value: number) => `${total ? Math.min(100, (value / total) * 100) : 0}%`;
  return (
    <span className="relative block h-2 overflow-hidden rounded-full bg-track" aria-hidden>
      <span className="absolute inset-y-0 left-0 rounded-full bg-primary/35" style={{ width: pct(learned) }} />
      <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: pct(mastered) }} />
    </span>
  );
}
