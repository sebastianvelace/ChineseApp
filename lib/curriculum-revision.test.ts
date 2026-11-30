import assert from "node:assert/strict";
import test from "node:test";
import legacy from "@/content/legacy/h25-v1-lessons.json";
import { getUnit } from "./content";
import { lessonTargets } from "./assemble";
import { CURRICULUM_REVISION } from "./progress-rules";
import { normalizeProgress } from "./progress-schema";

const lessons = legacy.lessons as Record<string, string[]>;
const at = "2026-11-01T12:00:00.000Z";
const unitLessons = (n: number) => Object.keys(lessons).filter((id) => id.startsWith(`h25-u${String(n).padStart(2, "0")}-`));

/** A learner who passed units 1–10 before the thematic reorder, saved without a curriculum revision. */
function oldUser(units: number[]) {
  const passed = Object.fromEntries(units.flatMap(unitLessons).map((id) => [id, { at, ratio: 1 }]));
  const card = (itemId: string) => ({ itemId, cardType: "meaning", introducedOn: "2026-11-01", due: at, stability: 9, difficulty: 4, elapsed_days: 2, scheduled_days: 9, learning_steps: 0, reps: 3, lapses: 0, state: 2, last_review: at });
  const cards = [...new Set(units.flatMap(unitLessons).flatMap((id) => lessons[id]!))].map(card);
  const xpEvents = [{ id: "lesson:h25-u01-l1", amount: 14, at }];
  return { value: { schemaVersion: 3, onboarded: true, passed, cards, xpEvents, seen: [] }, cards, xpEvents };
}

test("a learner who passed units 1-10 keeps every word, every pass and every card after the reorder", () => {
  const { value, cards, xpEvents } = oldUser([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const state = normalizeProgress(value);
  assert.equal(state.curriculumRev, CURRICULUM_REVISION);
  const seen = new Set(state.seen.map((row) => row.id));
  for (const id of Object.keys(lessons).filter((lesson) => Number(lesson.slice(5, 7)) <= 10)) {
    for (const word of lessons[id]!) assert.ok(seen.has(word), `${word} from ${id} was lost`);
  }
  for (let n = 1; n <= 10; n += 1) {
    for (const lesson of getUnit(`h25-u${String(n).padStart(2, "0")}`)!.lessons) assert.ok(state.passed[lesson.id], `${lesson.id} regressed`);
  }
  assert.equal(state.cards.length, cards.length);
  assert.deepEqual(state.xpEvents, xpEvents);
});

test("the migration runs once and leaves a current save alone", () => {
  const first = normalizeProgress(oldUser([1, 2, 3]).value);
  const second = normalizeProgress(JSON.parse(JSON.stringify(first)));
  assert.deepEqual(second.passed, first.passed);
  assert.deepEqual(second.seen.map((row) => row.id).sort(), first.seen.map((row) => row.id).sort());
});

test("a half-finished pair of merged units does not mark the new unit done", () => {
  const state = normalizeProgress(oldUser([1, 17]).value);
  for (const lesson of getUnit("h25-u17")!.lessons) assert.equal(state.passed[lesson.id], undefined, lesson.id);
  const both = normalizeProgress(oldUser([17, 18]).value);
  for (const lesson of getUnit("h25-u17")!.lessons) assert.ok(both.passed[lesson.id], lesson.id);
});

test("a revision 2 Everyday export preserves old links, saves and only the fully covered new lessons", () => {
  const old = getUnit("ev25-u01")!;
  const newUnit = getUnit("ev3-u01")!;
  const [first, , third] = old.lessons;
  const oldPasses = { [first.id]: { at, ratio: 1 }, [third.id]: { at, ratio: .9 } };
  const itemId = first.targetWordIds[0];
  const cards = [{ itemId, cardType: "meaning", introducedOn: "2026-11-01", due: at, stability: 9, difficulty: 4, elapsed_days: 2, scheduled_days: 9, learning_steps: 0, reps: 3, lapses: 0, state: 2, last_review: at }];
  const xpEvents = [{ id: `lesson:${first.id}`, amount: 14, at }];
  const state = normalizeProgress({ schemaVersion: 3, curriculumRev: 2, track: "everyday", passed: oldPasses, cards, xpEvents });
  const seen = new Set(state.seen.map(({ id }) => id));
  assert.equal(old.levelId, "everyday-2025");
  for (const id of [first, third].flatMap(lessonTargets)) assert.ok(seen.has(id));
  assert.deepEqual(state.passed[first.id], oldPasses[first.id]);
  assert.deepEqual(state.passed[third.id], oldPasses[third.id]);
  assert.ok(state.passed[newUnit.lessons[0].id]);
  assert.equal(state.passed[newUnit.lessons[2].id], undefined);
  assert.deepEqual(state.cards, cards);
  assert.deepEqual(state.xpEvents, xpEvents);
  assert.deepEqual(normalizeProgress(state), state);
});
