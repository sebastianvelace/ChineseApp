"use client";

import { Check } from "lucide-react";
import { Card, GoalRing } from "@/components/ui";
import { goalState } from "@/lib/goal";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

/** Today's goal: one component for every place that shows it, so the numbers cannot disagree. */
export function GoalCard() {
  const t = useT();
  const { xpToday, dailyGoal } = useProgress();
  const goal = goalState(xpToday, dailyGoal);
  return (
    <Card data-goal-card>
      <div className="flex items-center gap-4">
        <GoalRing value={xpToday} max={dailyGoal} label={goal.met ? t("goal.met") : t("today.goal", { done: xpToday, goal: dailyGoal })} />
        <div>
          <p className="text-sm font-semibold text-muted">{t("rail.goal")}</p>
          {goal.met ? (
            <>
              <p className="flex items-center gap-1.5 text-xl font-bold text-success"><Check size={20} strokeWidth={3} aria-hidden /> {t("goal.met")}</p>
              <p className="text-sm text-muted">{goal.extra ? t("goal.extra", { extra: goal.extra }) : t("rail.goalDone")}</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold tabular-nums">
                {xpToday}
                <span className="text-base font-semibold text-muted">/{dailyGoal} XP</span>
              </p>
              <p className="text-sm text-muted">{t("rail.goalLeft", { left: goal.left })}</p>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

/** The goal in one line: "14/20 XP", or "Goal reached" once it is met. */
export function GoalLine() {
  const t = useT();
  const { xpToday, dailyGoal } = useProgress();
  const goal = goalState(xpToday, dailyGoal);
  return <span data-goal-line>{goal.met ? t("goal.metShort") : t("today.goal", { done: xpToday, goal: dailyGoal })}</span>;
}
