/** The daily XP goals a learner can pick. One list, one default, read by onboarding, Me and the saved state. */
export const DAILY_GOALS = [10, 20, 50] as const;
export type DailyGoal = (typeof DAILY_GOALS)[number];
export const DEFAULT_DAILY_GOAL: DailyGoal = 20;

export function toDailyGoal(value: unknown): DailyGoal {
  return DAILY_GOALS.find((goal) => goal === value) ?? DEFAULT_DAILY_GOAL;
}

/** Where today stands against the goal. The ring uses `ratio` (never above 1); `extra` is XP past the goal. */
export function goalState(done: number, goal: number) {
  const safeDone = Math.max(0, done);
  const met = goal > 0 && safeDone >= goal;
  return { met, extra: met ? safeDone - goal : 0, left: Math.max(0, goal - safeDone), ratio: goal > 0 ? Math.min(1, safeDone / goal) : 0 };
}
