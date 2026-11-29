import assert from "node:assert/strict";
import test from "node:test";
import { freshCard, gradedItemIds, lessonRatings, practiceRating, rateCard, writingRating } from "./srs";
import { Rating } from "ts-fsrs";

test("practice grades by correctness, not by the clock", () => {
  assert.equal(practiceRating(false), Rating.Again);
  assert.equal(practiceRating(true), Rating.Good);
});

test("writing grades by stroke mistakes", () => {
  assert.equal(writingRating(0, false), Rating.Good);
  assert.equal(writingRating(2, false), Rating.Hard);
  assert.equal(writingRating(4, false), Rating.Again);
  assert.equal(writingRating(0, true), Rating.Again);
});

test("a higher target retention schedules sooner", () => {
  const now = new Date("2026-10-09T12:00:00Z");
  let low = freshCard("hsk1-w072", "meaning", "2026-10-09", now);
  let high = low;
  let at = now;
  for (let i = 0; i < 3; i += 1) {
    low = rateCard(low, Rating.Good, at, 0.8);
    high = rateCard(high, Rating.Good, at, 0.95);
    at = new Date(Math.max(new Date(low.due).getTime(), new Date(high.due).getTime()));
  }
  assert.ok(new Date(high.due).getTime() - new Date(high.last_review ?? 0).getTime() < new Date(low.due).getTime() - new Date(low.last_review ?? 0).getTime());
});

test("Good schedules later than Again, and two Goods match", () => {
  const now = new Date("2026-10-09T12:00:00Z");
  const card = freshCard("hsk1-w072", "meaning", "2026-10-09", now);
  const good = rateCard(card, Rating.Good, now);
  const again = rateCard(card, Rating.Again, now);
  assert.ok(new Date(good.due).getTime() > new Date(again.due).getTime());
  const at = new Date(good.due);
  assert.equal(rateCard(good, Rating.Good, at).due, rateCard(good, Rating.Good, at).due);
});

test("a stroke or radical miss marks that word, and a match covers every pair", () => {
  assert.deepEqual(gradedItemIds({ type: "stroke", itemId: "hsk1-w072" }), ["hsk1-w072"]);
  assert.deepEqual(gradedItemIds({ type: "radical", itemId: "hsk1-w035" }), ["hsk1-w035"]);
  assert.deepEqual(gradedItemIds({ type: "match", itemIds: ["a", "b"] }), ["a", "b"]);
  assert.deepEqual(gradedItemIds({ type: "build" }), []);
  assert.deepEqual(
    lessonRatings([
      { itemId: "hsk1-w072", ok: false },
      { itemId: "hsk1-w072", ok: true },
    ]).map((row) => row.rating),
    [1, 2],
  );
});
