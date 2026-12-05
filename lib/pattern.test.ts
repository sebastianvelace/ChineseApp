import assert from "node:assert/strict";
import test from "node:test";
import { allUnits } from "./content";
import { localizePattern, patternSlots } from "./pattern";

test("Spanish patterns translate the slot names and keep hanzi and letters", () => {
  assert.equal(localizePattern("statement + 吗？", "es"), "afirmación + 吗？");
  assert.equal(localizePattern("plural subject + 都 + predicate", "es"), "sujeto plural + 都 + predicado");
  assert.equal(localizePattern("A + 比 + B + adjective", "es"), "A + 比 + B + adjetivo");
  assert.equal(localizePattern("statement + 吗？", "en"), "statement + 吗？");
});

test("every slot name in a lesson pattern has a Spanish translation", () => {
  const missing = new Set<string>();
  for (const unit of allUnits()) {
    for (const lesson of unit.lessons) {
      const pattern = lesson.grammar?.pattern;
      if (!pattern) continue;
      for (const slot of patternSlots(pattern)) {
        if (localizePattern(slot, "es") === slot && slot !== "animal") missing.add(slot);
      }
    }
  }
  assert.deepEqual([...missing], []);
});
