import assert from "node:assert/strict";
import test from "node:test";
import { trackById } from "./content";
import { knownPrefix, placementQuestions, unitKnown } from "./placement";

const units = trackById("hsk")!.levels[0]!.units;

test("each unit asks four meaning questions with four distinct options", () => {
  const questions = placementQuestions(units[1]!, units.slice(0, 1));
  assert.equal(questions.length, 4);
  for (const question of questions) {
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.options.includes(question.itemId));
  }
});

test("three of four right means the unit is known", () => {
  assert.equal(unitKnown(3), true);
  assert.equal(unitKnown(2), false);
});

test("placement stops at the first unknown unit", () => {
  const scores = { [units[0]!.id]: 4, [units[1]!.id]: 3, [units[2]!.id]: 1, [units[3]!.id]: 4 };
  assert.deepEqual(knownPrefix(units, scores).map((unit) => unit.id), [units[0]!.id, units[1]!.id]);
});
