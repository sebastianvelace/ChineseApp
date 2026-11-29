import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { allTracks, courseUnits, getUnit } from "./content";
import { assembleLesson, lessonTargets } from "./assemble";
import { allGrammarPoints } from "./grammar";
import { knownRatio, knownThrough, readingsForUnit } from "./readings";
import { canTestLesson } from "./unlock";
import { normalizeProgress } from "./progress-schema";

test("both 2025 tracks teach every syllabus entry once with reading and writing practice", () => {
  const words = new Map(lexicon.words.map((word) => [word.id, word]));
  const written = readFileSync("data/official/hsk2025/handwriting-L1-2.txt", "utf8").trim().split(/\s+/);
  const points = allGrammarPoints().filter(({ level }) => level === 1);
  for (const track of allTracks()) {
    const units = track.levels[0].units;
    assert.equal(units.length, 20);
    const active = units.flatMap((unit) => unit.lessons);
    const entries = active.flatMap(lessonTargets).flatMap((id) => {
      const tags = words.get(id)?.tags;
      return tags?.hsk2025Level === 1 ? [tags.hsk2025Index] : [];
    });
    assert.equal(entries.length, 300);
    assert.equal(new Set(entries).size, 300);
    const planned = new Set(active.flatMap((lesson) => lesson.writing ?? []));
    assert.deepEqual([...planned].sort(), [...written].sort());
    for (const unit of units) {
      assert.ok(unit.lessons.length >= 4 && unit.lessons.length <= 5, unit.id);
      const graded = readingsForUnit(unit.id).find((reading) => reading.id.startsWith("read25-"));
      assert.ok(graded, unit.id);
      const length = graded.sentences.flatMap(({ hanzi }) => [...hanzi.matchAll(/\p{Script=Han}/gu)]).length;
      assert.ok(length >= 40 && length <= 150, graded.id);
      assert.ok(knownRatio(graded, knownThrough(unit.id)) >= .98, graded.id);
      for (const lesson of unit.lessons) {
        assert.ok(lessonTargets(lesson).length >= 4 && lessonTargets(lesson).length <= 6, lesson.id);
      }
    }
    for (const point of points) {
      const lesson = active.find(({ id }) => id === point.taughtIn?.[track.id]);
      assert.equal(lesson?.grammarPointId, point.id);
      const examples = new Set(point.examples);
      const graded = assembleLesson(lesson!.id).filter((item) => "sentenceId" in item && examples.has(item.sentenceId));
      assert.ok(graded.length >= 4, point.id);
    }
  }
});

test("an old unit pass restores vocabulary without rewriting XP and only fully known lessons can be tested out", () => {
  const unit = getUnit("hsk1-u06")!;
  const at = "2026-10-09T12:00:00Z";
  const xpEvents = [{ id: "test:unit-test:hsk1-u06", amount: 15, at }];
  const state = normalizeProgress({ schemaVersion: 3, passed: { "hsk1-u06": { at, ratio: 1 } }, xpEvents });
  assert.deepEqual(state.xpEvents, xpEvents);
  const restored = new Set(state.seen.map(({ id }) => id));
  for (const id of unit.lessons.flatMap(lessonTargets)) assert.ok(restored.has(id), id);
  assert.equal(courseUnits(unit.id)[0].id, "hsk1-u01");
  const lessonPasses = Object.fromEntries(unit.lessons.map(({ id }) => [id, { at, ratio: null }]));
  const oldExport = normalizeProgress({ schemaVersion: 3, passed: lessonPasses, xpEvents });
  for (const id of unit.lessons.flatMap(lessonTargets)) assert.ok(oldExport.seen.some((row) => row.id === id), id);
  assert.deepEqual(oldExport.xpEvents, xpEvents);
  const current = getUnit("h25-u01")!;
  const first = current.lessons[0];
  assert.equal(canTestLesson(current, first, {}, restored), false);
  assert.equal(canTestLesson(current, first, {}, new Set(lessonTargets(first))), true);
});
