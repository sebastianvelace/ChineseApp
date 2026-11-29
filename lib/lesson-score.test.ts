import assert from "node:assert/strict";
import test from "node:test";
import { buildMatches, lessonPassed, sentenceWordIds } from "./lesson-score";

test("a lesson passes at 80 percent of first tries", () => {
  assert.equal(lessonPassed(12, 15), true);
  assert.equal(lessonPassed(11, 15), false);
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
