"use client";

import { Flame, Shield, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { GoalCard } from "@/components/GoalCard";
import { ReviewCard } from "@/components/ReviewCard";
import { Card, ProgressBar } from "@/components/ui";
import { levelFor, levelSpan, useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { localDay } from "@/lib/progress-rules";

/** Desktop right column: today's goal, streak, reviews waiting and level. Hidden below xl, where RailDrawer shows the same cards. */
export function SideRail(props: RailProps = {}) {
  const t = useT();
  return (
    <aside className="fixed inset-y-0 right-0 hidden w-80 flex-col gap-4 overflow-y-auto border-l border-line p-5 xl:flex" aria-label={t("rail.label")}>
      <RailCards {...props} />
    </aside>
  );
}

type RailProps = {
  /** Shown above the goal (Learn puts the path and level picker here). */
  top?: ReactNode;
  afterLevel?: ReactNode;
  /** Pages that already show their reviews leave the review card out. */
  review?: boolean;
};

export function RailCards({ top, afterLevel, review = true }: RailProps) {
  const t = useT();
  const { xp, streak, freezes, weekDates, activeDays, locale } = useProgress();
  const level = levelFor(xp, locale);
  const span = levelSpan(xp);
  return (
    <>
      {top}
      <GoalCard />

      <StreakCard streak={streak} freezes={freezes} weekDates={weekDates} activeDays={activeDays} locale={locale} />

      {review ? <ReviewCard /> : null}

      <Card>
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-secondary" aria-hidden />
          <p className="font-bold">{t("me.level", { level: level.level, title: level.title })}</p>
        </div>
        <div className="mt-3">
          <ProgressBar value={xp - span.floor} max={span.next - span.floor} label={t("rail.levelNext", { left: span.next - xp })} size="sm" />
        </div>
        <p className="mt-2 text-sm text-muted">{t("rail.levelNext", { left: span.next - xp })}</p>
      </Card>
      {afterLevel}
    </>
  );
}

/** Streak with the week, and a first-day message instead of a lonely zero. */
export function StreakCard({ streak, freezes, weekDates, activeDays, locale }: { streak: number; freezes: number; weekDates: string[]; activeDays: string[]; locale: "en" | "es" }) {
  const t = useT();
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${streak ? "bg-progress/25 text-progress-ink" : "bg-paper-sunken text-muted"}`} aria-hidden>
          <Flame size={20} />
        </span>
        <div>
          <p className="font-bold">{streak ? t("streak.days", { count: streak }) : t("streak.startTitle")}</p>
          <p className="text-sm text-muted">{t(!streak ? "streak.startBody" : activeDays.includes(localDay(new Date())) ? "streak.safe" : "streak.keep")}</p>
        </div>
      </div>
      <ol className="mt-4 flex justify-between gap-1">
        {weekDates.map((date) => {
          const [year, month, day] = date.split("-").map(Number);
          const label = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).toLocaleDateString(locale === "es" ? "es" : "en", { weekday: "narrow" });
          const on = activeDays.includes(date);
          return (
            <li key={date} className="flex flex-1 flex-col items-center gap-1 text-xs text-muted">
              <span>{label}</span>
              <span role="img" className={`h-6 w-6 rounded-sm border-2 ${on ? "border-progress-ink bg-progress" : "border-line bg-paper-sunken"}`} aria-label={on ? t("streak.dayOn") : t("streak.dayOff")} />
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex items-start gap-2 text-sm text-muted">
        <Shield size={16} className="mt-0.5 shrink-0" aria-hidden />
        {freezes ? t("streak.freezes", { count: freezes }) : t("streak.freezeHow")}
      </p>
    </Card>
  );
}
