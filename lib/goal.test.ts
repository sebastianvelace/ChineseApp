import assert from "node:assert/strict";
import test from "node:test";
import { DAILY_GOALS, DEFAULT_DAILY_GOAL, goalState, toDailyGoal } from "./goal";
import { emptyProgress } from "./progress-rules";
import { normalizeProgress } from "./progress-schema";
import { dailyQuests } from "./achievements";

test("one default goal for a new guest, a saved state without one, and onboarding", () => {
  assert.equal(emptyProgress().dailyGoal, DEFAULT_DAILY_GOAL);
  assert.equal(normalizeProgress({ schemaVersion: 3 }).dailyGoal, DEFAULT_DAILY_GOAL);
  assert.equal(normalizeProgress({ schemaVersion: 3, dailyGoal: 7 }).dailyGoal, DEFAULT_DAILY_GOAL);
  assert.ok(DAILY_GOALS.includes(DEFAULT_DAILY_GOAL));
});

test("a goal the learner picked is kept, including 10", () => {
  for (const goal of DAILY_GOALS) assert.equal(normalizeProgress({ schemaVersion: 3, dailyGoal: goal }).dailyGoal, goal);
  assert.equal(toDailyGoal(10), 10);
});

test("the ring never goes past 100% and the extra XP is reported separately", () => {
  assert.deepEqual(goalState(4, 10), { met: false, extra: 0, left: 6, ratio: 0.4 });
  assert.deepEqual(goalState(10, 10), { met: true, extra: 0, left: 0, ratio: 1 });
  assert.deepEqual(goalState(175, 10), { met: true, extra: 165, left: 0, ratio: 1 });
  assert.equal(goalState(5, 0).ratio, 0);
});

test("the goal quest reads done/goal and stops at the goal", () => {
  const state = { ...emptyProgress(), dailyGoal: 10 as const, xpEvents: [{ id: "x", amount: 175, at: "2026-11-29T12:00:00.000Z" }] };
  const goal = dailyQuests(state, "2026-11-29").find((quest) => quest.id === "goal")!;
  assert.equal(goal.value, 10);
  assert.equal(goal.max, 10);
  assert.equal(goal.done, true);
});
