import assert from "node:assert/strict";
import test from "node:test";
import { addWordToReview, emptyProgress, markReadingDone, passNode } from "./progress-rules";
import { rateCard } from "./srs";
import { mergeProgress } from "./sync-merge";
import { Rating } from "ts-fsrs";

const day1 = new Date(2026, 10, 1, 10);
const day2 = new Date(2026, 10, 2, 10);

test("merging keeps lessons, words, XP and readings from both devices", () => {
  const phone = passNode({ ...emptyProgress(), onboarded: true }, "hsk1-u01-l1", "lesson", { ratio: 0.9, correct: 9, itemIds: ["hsk1-w072"] }, day1);
  const laptop = markReadingDone(addWordToReview({ ...emptyProgress(), onboarded: true }, "hsk1-w035", "read-hello", day2), "read-hello", day2);
  const merged = mergeProgress(phone, laptop);
  assert.ok(merged.passed["hsk1-u01-l1"]);
  assert.deepEqual(merged.seen.map((row) => row.id).sort(), ["hsk1-w035", "hsk1-w072"]);
  assert.ok(merged.readings["read-hello"]);
  assert.equal(merged.xpEvents.length, phone.xpEvents.length + laptop.xpEvents.length);
  assert.ok(merged.cards.some((card) => card.itemId === "hsk1-w035"));
  assert.ok(merged.cards.some((card) => card.itemId === "hsk1-w072"));
});

test("merging the same progress twice changes nothing", () => {
  const state = passNode({ ...emptyProgress(), onboarded: true }, "hsk1-u01-l1", "lesson", { ratio: 1, correct: 10, itemIds: ["hsk1-w072"] }, day1);
  const once = mergeProgress(state, state);
  assert.deepEqual(mergeProgress(once, state), once);
  assert.equal(once.xpEvents.length, state.xpEvents.length);
});

test("a card keeps its most recent review", () => {
  const base = addWordToReview({ ...emptyProgress(), onboarded: true }, "hsk1-w072", "x", day1);
  const reviewed = { ...base, cards: base.cards.map((card) => (card.cardType === "meaning" ? rateCard(card, Rating.Good, day2) : card)) };
  const merged = mergeProgress(base, reviewed);
  const meaning = merged.cards.find((card) => card.itemId === "hsk1-w072" && card.cardType === "meaning");
  assert.equal(meaning?.reps, 1);
});

test("settings come from the onboarded side, then from the most recent learner", () => {
  const fresh = emptyProgress();
  const set = { ...emptyProgress(), onboarded: true, locale: "es" as const, dailyGoal: 50 as const };
  assert.equal(mergeProgress(fresh, set).locale, "es");
  assert.equal(mergeProgress(set, fresh).dailyGoal, 50);
  assert.equal(mergeProgress(fresh, set).onboarded, true);
});
