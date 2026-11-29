import assert from "node:assert/strict";
import { test } from "node:test";
import { afterAnswer, initialPlays, itemKey, lessonProgress, MAX_RETRIES, RETRY_GAP } from "./lesson-queue";
import type { ExerciseItem } from "./types";

const items: ExerciseItem[] = [
  { type: "teach", itemId: "a", showGrammar: false },
  { type: "meaning", itemId: "a", options: ["a", "b"] },
  { type: "meaning", itemId: "b", options: ["a", "b"] },
  { type: "pinyin", itemId: "a", options: ["x", "y"] },
  { type: "pinyin", itemId: "b", options: ["x", "y"] },
  { type: "tone", itemId: "a", tone: 3 },
];

test("a miss brings the same exercise back a few turns later", () => {
  const queue = afterAnswer(initialPlays(items), 1, false);
  assert.equal(queue.length, items.length + 1);
  const back = queue[1 + 1 + RETRY_GAP]!;
  assert.equal(itemKey(back.item), itemKey(items[1]!));
  assert.equal(back.recycle, true);
});

test("a right answer and an ungraded step leave the queue alone", () => {
  const start = initialPlays(items);
  assert.equal(afterAnswer(start, 1, true).length, start.length);
  assert.equal(afterAnswer(start, 0, false).length, start.length);
});

test("a miss near the end goes to the end", () => {
  const queue = afterAnswer(initialPlays(items), items.length - 1, false);
  assert.equal(itemKey(queue.at(-1)!.item), itemKey(items.at(-1)!));
});

test("every turn has its own key, retries included", () => {
  let queue = initialPlays(items);
  queue = afterAnswer(queue, 1, false);
  queue = afterAnswer(queue, 5, false);
  assert.equal(new Set(queue.map((play) => play.key)).size, queue.length);
});

test("an exercise missed every time stops coming back after the retry limit", () => {
  let queue = initialPlays(items);
  let index = 1;
  for (let round = 0; round < MAX_RETRIES + 2; round += 1) {
    queue = afterAnswer(queue, index, false);
    index = queue.findIndex((play, i) => i > index && itemKey(play.item) === itemKey(items[1]!));
    if (index < 0) break;
  }
  assert.equal(queue.filter((play) => play.recycle).length, MAX_RETRIES);
});

test("progress counts mastered items, and fixed ones among the missed", () => {
  let queue = initialPlays(items);
  const answers = new Map<string, boolean>();
  answers.set(queue[1]!.key, false);
  queue = afterAnswer(queue, 1, false);
  answers.set(queue[2]!.key, true);
  let progress = lessonProgress(queue, answers);
  assert.deepEqual(progress, { planned: 5, mastered: 1, missed: 1, fixed: 0 });
  const retry = queue.find((play) => play.recycle)!;
  answers.set(retry.key, true);
  progress = lessonProgress(queue, answers);
  assert.deepEqual(progress, { planned: 5, mastered: 2, missed: 1, fixed: 1 });
});

test("an assisted or skipped stroke never comes back and counts as done", () => {
  const withStroke: ExerciseItem[] = [...items, { type: "stroke", char: "你", itemId: "a" }];
  for (const result of ["assisted", "skipped"] as const) {
    const queue = initialPlays(withStroke);
    const at = queue.length - 1;
    assert.equal(afterAnswer(queue, at, result).length, queue.length, result);
    const progress = lessonProgress(queue, new Map([[queue[at]!.key, result]]));
    assert.equal(progress.mastered, 1, result);
    assert.equal(progress.missed, 0, result);
  }
  const queue = initialPlays(withStroke);
  assert.equal(afterAnswer(queue, queue.length - 1, false).length, queue.length + 1);
});
