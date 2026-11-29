import assert from "node:assert/strict";
import test from "node:test";
import { allGrammarHubs, grammarRound } from "./grammar";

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
