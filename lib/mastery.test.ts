import assert from "node:assert/strict";
import { test } from "node:test";
import { Rating } from "ts-fsrs";
import { isWeak, recallDays, WEAK_PERCENT, weakestFirst, weakestQueue, wordMastery } from "./mastery";
import type { ReviewRow } from "./progress-rules";
import { freshCard, rateCard } from "./srs";

const word = "w-老师-lao3shi1";
let n = 0;
const row = (at: string, rating: number, source: ReviewRow["source"] = "practice"): ReviewRow =>
  ({ id: `r${n++}`, itemId: word, cardType: "meaning", rating, at, source });

test("correct answers on one day count as one recall day", () => {
  const reviews = [row("2026-12-01T10:00:00", Rating.Good), row("2026-12-01T10:01:00", Rating.Good), row("2026-12-01T10:02:00", Rating.Easy)];
  assert.equal(recallDays(reviews), 1);
  assert.equal(wordMastery([word], [], reviews).state, "progress");
});

test("three different days of correct recall master the word", () => {
  const reviews = [row("2026-12-01T10:00:00", Rating.Good), row("2026-12-03T10:00:00", Rating.Hard), row("2026-12-07T10:00:00", Rating.Good)];
  assert.equal(recallDays(reviews), 3);
  assert.equal(wordMastery([word], [], reviews).state, "mastered");
});

test("a miss starts the count again", () => {
  const reviews = [row("2026-12-01T10:00:00", Rating.Good), row("2026-12-03T10:00:00", Rating.Good), row("2026-12-04T10:00:00", Rating.Again), row("2026-12-05T10:00:00", Rating.Good)];
  assert.equal(recallDays(reviews), 1);
});

test("lesson answers are the first exposure, not recall days", () => {
  const reviews = [row("2026-12-01T10:00:00", Rating.Good, "lesson"), row("2026-12-02T10:00:00", Rating.Good, "lesson")];
  assert.equal(recallDays(reviews), 0);
  assert.deepEqual(wordMastery([word], [], reviews), { state: "unrated", percent: null, days: 0 });
});

test("a course review logged under several card types is one attempt", () => {
  const at = "2026-12-01T10:00:00";
  const reviews = (["meaning", "pinyin", "hanzi"] as const).map((cardType, i) => ({ ...row(at, i === 2 ? Rating.Again : Rating.Good, "review"), cardType }));
  assert.equal(recallDays(reviews), 0);
});

test("the percent is the FSRS chance of recall, and it fades with time", () => {
  const reviewed = rateCard(freshCard(word, "meaning", "2026-12-01", new Date("2026-12-01T10:00:00")), Rating.Good, new Date("2026-12-01T10:00:00"));
  const soon = wordMastery([word], [reviewed], [], new Date("2026-12-01T12:00:00")).percent ?? 0;
  const later = wordMastery([word], [reviewed], [], new Date("2027-01-15T12:00:00")).percent ?? 0;
  assert.ok(soon > 90, `just reviewed should be near 100, got ${soon}`);
  assert.ok(later < soon, "memory fades without review");
});

test("three weeks of FSRS stability also counts as mastered", () => {
  const stable = { ...freshCard(word, "meaning", "2026-11-01", new Date("2026-11-01")), stability: 30, reps: 4, state: 2, last_review: "2026-11-20T10:00:00.000Z" };
  assert.equal(wordMastery([word], [stable], [], new Date("2026-11-21")).state, "mastered");
});

test("weakest words come first, unrated ones last", () => {
  const rows = [
    { id: "a", mastery: { state: "progress" as const, percent: 80, days: 1 } },
    { id: "b", mastery: { state: "unrated" as const, percent: null, days: 0 } },
    { id: "c", mastery: { state: "progress" as const, percent: 35, days: 0 } },
  ];
  assert.deepEqual(weakestFirst(rows).map(({ id }) => id), ["c", "a", "b"]);
});

test("review-my-weakest picks words in progress, lowest first, and leaves mastered ones out", () => {
  const at = new Date("2026-11-01T10:00:00");
  const weak = rateCard(freshCard("w-你-ni3", "meaning", "2026-11-01", at), Rating.Again, at);
  const fresh = rateCard(freshCard("w-好-hao3", "meaning", "2026-11-01", at), Rating.Good, at);
  const held = { ...freshCard(word, "meaning", "2026-10-01", at), stability: 40, reps: 5, state: 2, last_review: "2026-11-01T10:00:00.000Z" };
  const seen = ["w-你-ni3", "w-好-hao3", word].map((id) => ({ id, at: at.toISOString(), nodeId: "h25-u01-l1" }));
  const queue = weakestQueue({ cards: [weak, fresh, held], reviews: [], seen }, new Date("2026-11-03T10:00:00"), { types: ["meaning"] });
  const order = [...new Set(queue.map(({ itemId }) => itemId))];
  assert.deepEqual(order, ["w-你-ni3", "w-好-hao3"]);
});

test("a word is weak only when practiced, unmastered and under the threshold", () => {
  assert.equal(isWeak({ state: "progress", percent: WEAK_PERCENT - 1, days: 1 }), true);
  assert.equal(isWeak({ state: "progress", percent: WEAK_PERCENT, days: 1 }), false);
  assert.equal(isWeak({ state: "progress", percent: null, days: 0 }), false);
  assert.equal(isWeak({ state: "mastered", percent: 40, days: 3 }), false);
});
