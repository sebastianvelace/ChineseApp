import assert from "node:assert/strict";
import test from "node:test";
import { assembleGrammarPoint } from "./assemble";
import { getSentence } from "./content";
import { allGrammarHubs, getGrammarPoint, grammarRound } from "./grammar";

test("every grammar exercise has its answer among the options and a reason for each wrong option", () => {
  for (const hub of allGrammarHubs()) {
    assert.ok(hub.title.es && hub.body.en && hub.examples.length >= 2, hub.id);
    for (const exercise of hub.exercises) {
      assert.ok(exercise.prompt.includes("＿＿"), `${hub.id}: ${exercise.prompt}`);
      assert.ok(exercise.options.some((option) => option.value === exercise.answer), `${hub.id}: ${exercise.prompt}`);
      for (const option of exercise.options) {
        if (option.value === exercise.answer) continue;
        assert.ok(option.why.es && option.why.en, `${hub.id}: ${option.value}`);
      }
    }
  }
});

test("rounds keep every exercise", () => {
  const hub = allGrammarHubs()[0]!;
  assert.equal(grammarRound(hub, "a").length, hub.exercises.length);
});

test("key HSK 1 points give two common errors and a graded sentence choice", () => {
  const keys = ["1.2-1", "2.6.1-1", "5.1.1-2", "2.6.6-1", "2.9.2-1", "2.9.3-1", "6.1.1-1", "6.1.2-1"];
  for (const key of keys) {
    const point = getGrammarPoint(`g25-1-${key}`)!;
    assert.ok(point.commonErrors && point.commonErrors.length >= 2, point.id);
    for (const error of point.commonErrors) assert.ok(error.es && error.en, point.id);
    assert.deepEqual(new Set(point.exercises?.map(({ type }) => type)), new Set(["cloze", "order", "choose"]));
    const item = assembleGrammarPoint(point.id).find((exercise) => exercise.type === "choose-sentence");
    assert.ok(item);
    assert.equal(new Set(item.options).size, item.options.length, point.id);
    const correct = getSentence(item.sentenceId)!;
    assert.ok(item.options.includes(correct.hanzi), point.id);
    for (const option of item.options) assert.deepEqual([...option].sort(), [...correct.hanzi].sort(), point.id);
  }
});

test("verbal and sentence-final 了 have six linked minimal pairs", () => {
  const completed = getGrammarPoint("g25-1-6.1.1-1")!;
  const change = getGrammarPoint("g25-1-6.1.2-1")!;
  assert.deepEqual(completed.aspectPairs, change.aspectPairs);
  assert.equal(completed.aspectPairs?.length, 6);
  for (const pair of completed.aspectPairs ?? []) {
    const verb = getSentence(pair.completed)!;
    const final = getSentence(pair.change)!;
    assert.equal(verb.hanzi.replace("了", ""), final.hanzi.replace("了", ""));
    assert.match(final.hanzi, /了。$/u);
    assert.doesNotMatch(verb.hanzi, /了。$/u);
    assert.ok(verb.pinyin && final.pinyin && verb.translation.es !== final.translation.es);
  }
});
