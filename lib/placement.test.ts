import assert from "node:assert/strict";
import test from "node:test";
import { trackById } from "./content";
import { knownPrefix, optionGloss, LEVEL_GATE_COUNT, LEVEL_GATE_PASS, levelGatePassed, levelGateQuestions, placementQuestions, placementUnits, unitKnown } from "./placement";

const hsk1Units = trackById("hsk")!.levels[0]!.units;
const hsk2Units = trackById("hsk")!.levels[1]!.units;
const hsk3Units = trackById("hsk")!.levels[2]?.units ?? [];

test("each unit asks four meaning questions with four distinct options", () => {
  const questions = placementQuestions(hsk1Units[1]!, hsk1Units.slice(0, 1));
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
  const scores = { [hsk1Units[0]!.id]: 4, [hsk1Units[1]!.id]: 3, [hsk1Units[2]!.id]: 1, [hsk1Units[3]!.id]: 4 };
  assert.deepEqual(knownPrefix(hsk1Units, scores).map((unit) => unit.id), [hsk1Units[0]!.id, hsk1Units[1]!.id]);
});

test("HSK placement spans every unit of every HSK level and provides an 8-question level gate", () => {
  const allHsk = placementUnits("hsk");
  assert.equal(allHsk.length, hsk1Units.length + hsk2Units.length + hsk3Units.length);
  assert.equal(allHsk[0]!.id, "h25-u01");
  assert.equal(allHsk[18]!.id, "h2-u01");
  assert.equal(placementUnits("hsk", 2).length, hsk2Units.length + hsk3Units.length);

  const hsk2Questions = placementQuestions(hsk2Units[0]!, hsk1Units);
  assert.equal(hsk2Questions.length, 4);
  for (const q of hsk2Questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.itemId));
  }

  const gate = levelGateQuestions(hsk1Units);
  assert.equal(gate.length, LEVEL_GATE_COUNT);
  assert.equal(new Set(gate.map((q) => q.itemId)).size, LEVEL_GATE_COUNT);
  for (const q of gate) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.itemId));
  }
  assert.equal(levelGatePassed(LEVEL_GATE_PASS), true);
  assert.equal(levelGatePassed(LEVEL_GATE_PASS - 1), false);
});

test("a new placement attempt draws other questions", () => {
  const unit = placementUnits("hsk")[2]!;
  const first = placementQuestions(unit, [], "a").map(({ itemId, options }) => `${itemId}:${options.join(",")}`);
  const again = placementQuestions(unit, [], "a").map(({ itemId, options }) => `${itemId}:${options.join(",")}`);
  const other = placementQuestions(unit, [], "b").map(({ itemId, options }) => `${itemId}:${options.join(",")}`);
  assert.deepEqual(first, again);
  assert.notDeepEqual(first, other);
});

test("answer options drop bracketed notes that give the answer away", () => {
  assert.equal(optionGloss("(sufijo plural para personas)"), "sufijo plural para personas");
  assert.equal(optionGloss("¿cuántos? (cantidad pequeña)"), "¿cuántos?");
  assert.equal(optionGloss("usted (trato respetuoso)"), "usted");
  assert.equal(optionGloss("hola"), "hola");
});
