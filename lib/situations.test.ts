import assert from "node:assert/strict";
import test from "node:test";
import { allUnits } from "./content";
import { allSituations, situationAvailable, situationTurns } from "./situations";

test("each situation turn has its answer among the options and reasons for wrong ones", () => {
  for (const situation of allSituations()) {
    for (const turn of situation.turns) {
      assert.ok(turn.line.zh && turn.line.pinyin && turn.line.es && turn.line.en, situation.id);
      assert.ok(turn.options.some((option) => option.zh === turn.answer), `${situation.id}: ${turn.answer}`);
      for (const option of turn.options) if (option.zh !== turn.answer) assert.ok(option.why.es && option.why.en, `${situation.id}: ${option.zh}`);
    }
  }
});

test("turns keep conversation order", () => {
  const situation = allSituations()[0]!;
  assert.deepEqual(situationTurns(situation, "x").map((turn) => turn.line.zh), situation.turns.map((turn) => turn.line.zh));
});

test("finishing one later unit cannot unlock a scene that needs earlier vocabulary", () => {
  const taxi = allSituations().find(({ id }) => id === "taxi")!;
  const units = allUnits().filter(({ trackId }) => trackId === "hsk");
  const end = units.findIndex(({ id }) => id === taxi.unitIds[0]);
  const completion = (rows: typeof units) => Object.fromEntries(rows.flatMap((unit) => unit.lessons.map(({ id }) => [id, true])));
  assert.equal(situationAvailable(taxi, completion(units.slice(end, end + 1))), false);
  assert.equal(situationAvailable(taxi, completion(units.slice(0, end + 1))), true);
});
