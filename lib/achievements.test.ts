import assert from "node:assert/strict";
import test from "node:test";
import { achievements, dailyQuests, newAchievements } from "./achievements";
import { emptyProgress, markReadingDone, passNode } from "./progress-rules";

const now = new Date(2026, 10, 29, 12);

test("a new learner has nothing unlocked", () => {
  assert.equal(achievements(emptyProgress()).filter((row) => row.unlocked).length, 0);
});

test("passing a lesson and reading a text unlock their milestones once", () => {
  let state = passNode(emptyProgress(), "hsk1-u01-l1", "lesson", { ratio: 1, correct: 10, itemIds: ["hsk1-w072", "hsk1-w035"] }, now);
  state = markReadingDone(state, "read-hello", now);
  const unlocked = newAchievements(state, []).map((row) => row.id);
  assert.ok(unlocked.includes("first-lesson"));
  assert.ok(unlocked.includes("first-reading"));
  assert.deepEqual(newAchievements(state, unlocked), []);
});

test("daily quests: the goal plus two that fit the learner, with today's progress", () => {
  const fresh = dailyQuests(emptyProgress(), now);
  assert.equal(fresh[0]?.id, "goal");
  assert.equal(fresh.length, 3);
  assert.ok(!fresh.some((quest) => quest.id === "reviews" || quest.id === "write" || quest.id === "listen"));
  const read = dailyQuests(markReadingDone(emptyProgress(), "read-hello", now), now);
  const quest = read.find((row) => row.id === "read");
  if (quest) assert.equal(quest.done, true);
});
