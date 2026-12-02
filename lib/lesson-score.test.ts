import assert from "node:assert/strict";
import test from "node:test";
import { buildMatches, lessonPassed, lessonScore, sentenceWordIds, type FirstTry } from "./lesson-score";
import type { ExerciseItem } from "./types";

test("a lesson passes at 70 percent of first tries", () => {
  assert.equal(lessonPassed(11, 15), true);
  assert.equal(lessonPassed(10, 15), false);
  assert.equal(lessonPassed(7, 10), true);
  assert.equal(lessonPassed(6, 10), false);
  assert.equal(lessonPassed(0, 15), false);
  assert.equal(lessonPassed(4, 5), true);
  assert.equal(lessonPassed(0, 0), true);
});

test("a sentence lists each word once, in order", () => {
  assert.deepEqual(
    sentenceWordIds([
      { wordId: "hsk1-w072" },
      { text: "。" } as { wordId?: string },
      { wordId: "hsk1-w072" },
      { supportId: "sup-ba" },
    ]),
    ["hsk1-w072", "sup-ba"],
  );
});

test("identical sentence tiles can swap and still match", () => {
  const tokens = [{ text: "十" }, { text: "一" }, { text: "十" }];
  assert.equal(buildMatches(["0", "1", "2"], tokens), true);
  assert.equal(buildMatches(["2", "1", "0"], tokens), true);
  assert.equal(buildMatches(["1", "0", "2"], tokens), false);
});

test("a distractor tile in the answer fails the sentence", () => {
  const tokens = [{ text: "我" }, { text: "是" }, { text: "学生" }];
  assert.equal(buildMatches(["0", "1", "2"], tokens, ["老师"]), true);
  assert.equal(buildMatches(["0", "1", "3"], tokens, ["老师"]), false);
});

test("building accepts another correct word order listed for the sentence", () => {
  const tokens = [{ text: "今天" }, { text: "我" }, { text: "很" }, { text: "高兴" }];
  assert.equal(buildMatches(["1", "0", "2", "3"], tokens, [], ["我今天很高兴。"]), true);
  assert.equal(buildMatches(["1", "0", "2", "3"], tokens), false);
  assert.equal(buildMatches(["2", "0", "1", "3"], tokens, [], ["我今天很高兴。"]), false);
});

test("strokes and tones stay out of the pass score and are tallied apart", () => {
  const meaning = (itemId: string): ExerciseItem => ({ type: "meaning", itemId, options: [itemId] });
  const tries: FirstTry[] = [
    { item: meaning("a"), result: true },
    { item: meaning("b"), result: true },
    { item: meaning("c"), result: true },
    { item: meaning("d"), result: true },
    { item: meaning("e"), result: false },
    { item: { type: "stroke", char: "你", itemId: "a" }, result: "skipped" },
    { item: { type: "tone", itemId: "a", tone: 3 }, result: false },
  ];
  const score = lessonScore(tries);
  assert.equal(score.graded, 5);
  assert.equal(score.correct, 4);
  assert.equal(score.ratio, 0.8);
  assert.deepEqual(score.practice, { done: 0, total: 2 });
  assert.equal(lessonPassed(score.correct, score.graded), true);
  // The same lesson with the strokes and tone wrong would have failed under the old count (4 of 7).
  assert.equal(lessonPassed(4, 7), false);
  assert.equal(lessonScore([{ item: { type: "stroke", char: "好", itemId: "a" }, result: "assisted" }]).ratio, 1);
});

test("HSK 2 write-sentence and HSK 3 describe-image stay out of the pass score while component counts toward passing", () => {
  const comp: ExerciseItem = { type: "component", char: "好", itemId: "a", pattern: "____ + 子", answer: "女", options: ["女", "亻", "口", "木"] };
  const write: ExerciseItem = { type: "write-sentence", sentenceId: "h2-u01-l3-s1", char: "间", charPinyin: "jiān", itemId: "a", blankAt: 2, charIndex: 2 };
  const describe: ExerciseItem = { type: "describe-image", itemId: "w-安静-an1jing4", sentenceId: "h3-u19-l5-s1", picture: "🤫" };
  const score = lessonScore([
    { item: comp, result: true },
    { item: write, result: "skipped" },
    { item: describe, result: false },
  ]);
  assert.equal(score.graded, 1);
  assert.equal(score.correct, 1);
  assert.equal(score.ratio, 1);
  assert.deepEqual(score.practice, { done: 0, total: 2 });
});
