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
