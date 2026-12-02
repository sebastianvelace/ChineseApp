import assert from "node:assert/strict";
import test from "node:test";
import { getUnit, trackById } from "./content";
import { activeHskLevelFor, lessonLockOrder, nextLessonStep, resumeTarget, unitLockReason } from "./unlock";

const units = trackById("hsk")?.levels[0]?.units ?? [];

test("a new learner continues at the first lesson", () => {
  assert.equal(resumeTarget(units, {})?.href, "/app/lesson/h25-u01-l1");
});

test("finished lessons continue into the next unit before the culture note", () => {
  const passed: Record<string, unknown> = {};
  for (const lesson of units[0]?.lessons ?? []) passed[lesson.id] = { at: "t" };
  const next = resumeTarget(units, passed);
  assert.equal(next?.kind, "lesson");
  assert.equal(next?.href, "/app/lesson/h25-u02-l1");
});

test("the last lesson of a unit continues into the next unit's first lesson", () => {
  const unit = getUnit("hsk1-u01");
  assert.ok(unit);
  const step = nextLessonStep(unit, "hsk1-u01-l3", { "hsk1-u01-l1": true, "hsk1-u01-l2": true });
  assert.deepEqual(step, { href: "/app/lesson/hsk1-u02-l1", kind: "lesson" });
});

test("lesson 1 continues to lesson 2", () => {
  const unit = getUnit("hsk1-u01");
  assert.ok(unit);
  assert.equal(nextLessonStep(unit, "hsk1-u01-l1", {})?.href, "/app/lesson/hsk1-u01-l2");
});

test("the culture note is next only after the track lessons are done", () => {
  const passed: Record<string, unknown> = {};
  for (const unit of units) for (const lesson of unit.lessons) passed[lesson.id] = { at: "t" };
  assert.equal(resumeTarget(units, passed)?.href, "/app/talk/h25-u01-tt");
});

test("a closed unit says which unit to finish, and offers its exam once that unit is open", () => {
  const second = getUnit("h25-u02")!;
  const third = getUnit("h25-u03")!;
  const closed = unitLockReason(third, {})!;
  assert.equal(closed.previous.id, "h25-u02");
  assert.equal(closed.open, false);
  const afterFirst = Object.fromEntries(getUnit("h25-u01")!.lessons.map((lesson) => [lesson.id, true]));
  const open = unitLockReason(third, afterFirst)!;
  assert.equal(open.open, true);
  assert.equal(unitLockReason(second, afterFirst), null);
});

test("a locked lesson names the lesson to finish first", () => {
  const unit = getUnit("h25-u01")!;
  assert.equal(lessonLockOrder(unit, unit.lessons[0]!, {}), null);
  assert.equal(lessonLockOrder(unit, unit.lessons[2]!, { [unit.lessons[0]!.id]: true }), 2);
  assert.equal(lessonLockOrder(unit, unit.lessons[1]!, { [unit.lessons[0]!.id]: true }), null);
});

test("finishing HSK 1 continues to HSK 2 unit 1 when all levels of the HSK track are included", () => {
  const allHskUnits = trackById("hsk")!.levels.flatMap((level) => level.units);
  const passed = Object.fromEntries(units.flatMap((unit) => unit.lessons.map((lesson) => [lesson.id, { at: "t" }])));
  assert.equal(resumeTarget(allHskUnits, passed)?.href, "/app/lesson/h2-u01-l1");
});

test("finishing HSK 2 continues to HSK 3 unit 1 when all levels of the HSK track are included", () => {
  const levels = trackById("hsk")!.levels;
  const allHskUnits = levels.flatMap((level) => level.units);
  const prior = [...levels[0]!.units, ...levels[1]!.units];
  const passed = Object.fromEntries(prior.flatMap((unit) => unit.lessons.map((lesson) => [lesson.id, { at: "t" }])));
  assert.equal(resumeTarget(allHskUnits, passed)?.href, "/app/lesson/h3-u01-l1");
  const lastHsk2 = levels[1]!.units.at(-1)!;
  assert.deepEqual(nextLessonStep(lastHsk2, "h2-u11-l4", passed), { href: "/app/lesson/h3-u01-l1", kind: "lesson" });
});

test("activeHskLevelFor defaults to the highest unlocked HSK level and respects user tab choice", () => {
  const levels = trackById("hsk")!.levels;
  const hsk1Passed = Object.fromEntries(levels[0]!.units.flatMap((u) => u.lessons.map((l) => [l.id, { at: "t" }])));
  const hsk2Passed = Object.fromEntries([...levels[0]!.units, ...levels[1]!.units].flatMap((u) => u.lessons.map((l) => [l.id, { at: "t" }])));

  assert.equal(activeHskLevelFor({}), 1);
  assert.equal(activeHskLevelFor(hsk1Passed), 2);
  assert.equal(activeHskLevelFor(hsk2Passed), 3);
  assert.equal(activeHskLevelFor(hsk2Passed, 1), 1);
  assert.equal(activeHskLevelFor({}, 3), 3);
});
