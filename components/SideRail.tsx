"use client";

import { Flame, Layers, Shield, Sparkles } from "lucide-react";
import Link from "next/link";
import { Card, GoalRing, ProgressBar } from "@/components/ui";
import { levelFor, levelSpan, useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

/** Desktop right column: today's goal, streak, reviews waiting and level. Hidden below xl. */
export function SideRail({ due }: { due: number }) {
  const t = useT();
  const { xp, xpToday, dailyGoal, streak, freezes, weekDates, activeDays, locale } = useProgress();
  const level = levelFor(xp, locale);
  const span = levelSpan(xp);
  return (
    <aside className="fixed inset-y-0 right-0 hidden w-80 flex-col gap-4 overflow-y-auto border-l border-line p-5 xl:flex" aria-label={t("rail.label")}>
      <Card>
        <div className="flex items-center gap-4">
          <GoalRing value={xpToday} max={dailyGoal} label={t("today.goal", { done: xpToday, goal: dailyGoal })} />
          <div>
            <p className="text-sm font-semibold text-muted">{t("rail.goal")}</p>
            <p className="text-2xl font-bold tabular-nums">
              {xpToday}
              <span className="text-base font-semibold text-muted">/{dailyGoal} XP</span>
            </p>
            <p className="text-sm text-muted">{t(xpToday >= dailyGoal ? "rail.goalDone" : "rail.goalLeft", { left: Math.max(0, dailyGoal - xpToday) })}</p>
          </div>
        </div>
      </Card>

      <StreakCard streak={streak} freezes={freezes} weekDates={weekDates} activeDays={activeDays} locale={locale} />

      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-soft text-secondary" aria-hidden>
            <Layers size={20} />
          </span>
          <div className="flex-1">
            <p className="font-bold">{due ? t("rail.due", { count: due }) : t("rail.noDue")}</p>
            <p className="text-sm text-muted">{t(due ? "rail.dueBody" : "rail.noDueBody")}</p>
          </div>
        </div>
        {due ? (
          <Link href="/app/practice/session" onClick={(event) => openOffline(event, "/app/practice/session")} className="btn-primary pressable mt-4 inline-flex items-center justify-center">
            {t("practice.review")}
          </Link>
        ) : null}
      </Card>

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
    </aside>
  );
}

/** Streak with the week, and a first-day message instead of a lonely zero. */
export function StreakCard({ streak, freezes, weekDates, activeDays, locale }: { streak: number; freezes: number; weekDates: string[]; activeDays: string[]; locale: "en" | "es" }) {
  const t = useT();
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${streak ? "bg-primary text-on-accent" : "bg-paper-sunken text-muted"}`} aria-hidden>
          <Flame size={20} />
        </span>
        <div>
          <p className="font-bold">{streak ? t("streak.days", { count: streak }) : t("streak.startTitle")}</p>
          <p className="text-sm text-muted">{t(streak ? "streak.keep" : "streak.startBody")}</p>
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
              <span className={`h-7 w-7 rounded-full ${on ? "bg-primary" : "bg-line"}`} aria-label={on ? t("streak.dayOn") : t("streak.dayOff")} />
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
