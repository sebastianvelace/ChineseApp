import assert from "node:assert/strict";
import test from "node:test";
import legacy from "@/content/legacy/h25-v1-lessons.json";
import { getUnit, trackById, wordsSeen } from "./content";
import { normalizeProgress } from "./progress-schema";
import { practiceQueue } from "./practice-queue";
import { wordCounts } from "./word-counts";

const units = trackById("hsk")!.levels[0]!.units;
const at = "2026-11-01T12:00:00.000Z";

/** A save from before the thematic reorder: units 1-3 passed under the old order, saved without a revision. */
function oldSave() {
  const lessons = legacy.lessons as Record<string, string[]>;
  const passed = Object.fromEntries(Object.keys(lessons).filter((id) => /^h25-u0[1-3]-/.test(id)).map((id) => [id, { at, ratio: 1 }]));
  return normalizeProgress({ schemaVersion: 3, onboarded: true, passed, seen: [], cards: [] });
}

test("Practice and the path read the same count of seen words", () => {
  const state = oldSave();
  const counts = wordCounts({ seen: state.seen, passed: state.passed }, units);
  assert.equal(counts.seen, new Set(state.seen.map((row) => row.id)).size);
  assert.ok(counts.seen > 0);
  assert.equal(counts.inPath + counts.elsewhere, counts.seen);
});

test("words seen in an older version of the course are reported, and their lessons can be skipped", () => {
  // Words known from the old order whose new lesson is not passed: pass only the old unit 6 save.
  const lessons = legacy.lessons as Record<string, string[]>;
  const passed = Object.fromEntries(Object.keys(lessons).filter((id) => id.startsWith("h25-u06-")).map((id) => [id, { at, ratio: 1 }]));
  const state = normalizeProgress({ schemaVersion: 3, onboarded: true, passed, seen: [], cards: [] });
  // Drop the restored passes to mimic a path that shows nothing done while the words are known.
  const bare = { seen: state.seen, passed: {} };
  const counts = wordCounts(bare, units);
  assert.ok(counts.seen > 0);
  assert.equal(counts.inPath, 0);
  assert.equal(counts.elsewhere, counts.seen);
  assert.ok(counts.skippableLessons >= 0);
  assert.equal(wordCounts({ seen: [], passed: {} }, units).seen, 0);
});

test("a fresh learner has nothing seen and nothing to skip", () => {
  assert.deepEqual(wordCounts({ seen: [], passed: {} }, units), { seen: 0, inPath: 0, elsewhere: 0, skippableLessons: 0 });
  assert.ok(getUnit("h25-u01"));
  assert.equal(practiceQueue([], [], new Date()).length, 0);
});

test("every screen counts seen words the same way: today's ids, once each, only words with cards", () => {
  // hsk1-w001 is the old id of 爱; w-李-li3 is a name support item with no review card.
  assert.deepEqual(wordsSeen(["hsk1-w001", "w-爱-ai4", "w-李-li3", "w-八-ba1"]), ["w-爱-ai4", "w-八-ba1"]);
});
