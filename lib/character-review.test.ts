import assert from "node:assert/strict";
import { test } from "node:test";
import { characterQuestions, seenCharacters } from "./character-review";
import { characterCue } from "./content";

test("the trace cue gives a standalone reading and labels compounds as context", () => {
  assert.deepEqual(characterCue("对", "w-对-dui4"), {
    char: "对", pinyin: "duì", gloss: { es: "hacia; con respecto a", en: "toward; regarding" },
  });
  assert.equal(characterCue("朋", "w-朋友-peng2you5")?.context, "朋友");
  assert.equal(characterCue("朋", "w-朋友-peng2you5")?.pinyin, "péng");
  assert.equal(characterCue("只", "w-只-zhi3")?.pinyin, "zhǐ");
  assert.equal(characterCue("只", "w-只-zhi1")?.pinyin, "zhī");
});

test("the round uses only unique characters seen alone or in words", () => {
  const cues = seenCharacters(["w-你-ni3", "w-好-hao3", "w-你好-ni3hao3", "w-朋友-peng2you5", "missing"]);
  assert.deepEqual(cues.map(({ char }) => char), ["你", "好", "朋", "友"]);
  assert.equal(cues[0].context, undefined);
  const questions = characterQuestions(cues, "es", "test");
  assert.deepEqual(questions.map(({ fromHanzi }) => fromHanzi), [true, false, true, false]);
  assert.ok(questions.every(({ cue, choices }) => choices.includes(cue) && choices.length === 4));
  assert.equal(characterQuestions(cues.slice(0, 1), "es", "test").length, 0);
});
