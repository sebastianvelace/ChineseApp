import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { allTracks, courseUnits, getUnit, trackById } from "./content";
import { assembleLesson, lessonTargets } from "./assemble";
import { buildUnitExam, examItems } from "./exam";
import { allGrammarPoints } from "./grammar";
import { CURRICULUM_REVISION, emptyProgress, passNode } from "./progress-rules";
import { normalizeProgress, parseProgressExport, serializeProgress } from "./progress-schema";
import { knownRatio, knownThrough, readingsForUnit } from "./readings";
import { isGraded } from "./types";
import { canTestLesson, unitUnlocked } from "./unlock";

test("both 2025 tracks teach every syllabus entry once with reading and writing practice", () => {
  const words = new Map(lexicon.words.map((word) => [word.id, word]));
  const written = readFileSync("data/official/hsk2025/handwriting-L1-2.txt", "utf8").trim().split(/\s+/);
  const points = allGrammarPoints().filter(({ level }) => level === 1);
  for (const track of allTracks()) {
    const units = track.levels[0].units;
    assert.equal(units.length, 18);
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

const CORE_EARLY = ["这", "那", "喜欢", "爱", "吃饭", "水", "会", "能", "工作", "住", "想", "要", "在", "有"];

test("everyday-critical words are introduced before unit 8 in both routes", () => {
  const byHanzi = new Map<string, string>();
  for (const word of lexicon.words) if (!byHanzi.has(word.hanzi)) byHanzi.set(word.hanzi, word.id);
  for (const track of allTracks()) {
    const units = track.levels[0].units;
    const cutoff = units.findIndex((unit) => unit.order === 8);
    const early = new Set(units.slice(0, cutoff).flatMap((unit) => unit.lessons.flatMap(lessonTargets)));
    for (const hanzi of CORE_EARLY) assert.ok(early.has(byHanzi.get(hanzi)!), `${track.id}: ${hanzi} comes too late`);
  }
});

test("each lesson has its own title, never the unit's", () => {
  for (const track of allTracks()) {
    for (const unit of track.levels[0].units) {
      const titles = unit.lessons.map((lesson) => lesson.title.es);
      assert.equal(new Set(titles).size, titles.length, unit.id);
      for (const lesson of unit.lessons) assert.notEqual(lesson.title.es, unit.title.es, lesson.id);
    }
  }
});

test("the Everyday route has independent situations, dialogues and lesson vocabulary groupings", () => {
  const [hsk, everyday] = allTracks();
  const signature = (ids: string[]) => [...ids].sort().join("|");
  const hskLessons = hsk.levels[0].units.flatMap((unit) => unit.lessons);
  const everydayUnits = everyday.levels[0].units;
  const hskSignatures = new Set(hskLessons.map((lesson) => signature(lessonTargets(lesson))));
  const everydayLessons = everydayUnits.flatMap((unit) => unit.lessons);
  const shared = everydayLessons.filter((lesson) => hskSignatures.has(signature(lessonTargets(lesson))));
  assert.ok(shared.length / everydayLessons.length <= .30, `${shared.length}/${everydayLessons.length} matched`);
  assert.ok(everydayUnits.every((unit) => unit.review.dialogueId === `${unit.id}-dialogue`));
  assert.equal(new Set(everydayLessons.map((lesson) => lesson.title.es)).size, everydayLessons.length);
  assert.ok(everydayUnits.find((unit) => unit.title.es.includes("precios"))!.order < 10);
    for (const id of ["read-name", "read-dates", "read-shop", "read-beijing"]) {
      assert.ok(everydayUnits.some((unit) => readingsForUnit(unit.id).some((row) => row.id === id)), id);
    }
});

test("HSK 2 (hsk2-2025) teaches all 204 syllabus entries in 11 units with readings and grammar", () => {
  const words = new Map(lexicon.words.map((word) => [word.id, word]));
  const hsk = trackById("hsk")!;
  const hsk1 = hsk.levels[0]!;
  const hsk2 = hsk.levels.find((level) => level.id === "hsk2-2025")!;
  assert.ok(hsk2);
  assert.equal(hsk2.units.length, 11);
  assert.equal(hsk2.units[0]!.requiresUnitId, hsk1.units.at(-1)!.id);

  const active = hsk2.units.flatMap((unit) => unit.lessons);
  const allHskLessons = [...hsk1.units.flatMap((unit) => unit.lessons), ...active];
  const level2Indexes = allHskLessons.flatMap(lessonTargets).flatMap((id) => {
    const tags = words.get(id)?.tags;
    return tags?.hsk2025Level === 2 ? [tags.hsk2025Index] : [];
  });
  assert.equal(level2Indexes.length, 204);
  assert.equal(new Set(level2Indexes).size, 204);

  for (const [index, unit] of hsk2.units.entries()) {
    if (index > 0) assert.equal(unit.requiresUnitId, hsk2.units[index - 1]!.id, unit.id);
    assert.equal(unit.lessons.length, 4, unit.id);
    const titles = unit.lessons.map((lesson) => lesson.title.es);
    assert.equal(new Set(titles).size, titles.length, unit.id);

    const graded = readingsForUnit(unit.id).find((reading) => reading.id.startsWith("read2-"));
    assert.ok(graded, unit.id);
    assert.ok(graded.question, `${graded.id} missing comprehension question`);
    const length = graded.sentences.flatMap(({ hanzi }) => [...hanzi.matchAll(/\p{Script=Han}/gu)]).length;
    assert.ok(length >= 100 && length <= 250, graded.id);
    assert.ok(knownRatio(graded, knownThrough(unit.id)) >= 0.98, graded.id);

    for (const lesson of unit.lessons) {
      assert.notEqual(lesson.title.es, unit.title.es, lesson.id);
      const count = lessonTargets(lesson).length;
      // Unit 11 focuses on grammar using already known vocabulary (0–1 new words per lesson).
      if (unit.id === "h2-u11") {
        assert.ok(count <= 1, lesson.id);
      } else {
        assert.ok(count >= 3 && count <= 7, `${lesson.id} has ${count} target words`);
      }
      const assembled = assembleLesson(lesson.id);
      assert.ok(assembled.some(isGraded), `${lesson.id} has no graded items`);
    }
  }

  const points = allGrammarPoints().filter(({ level }) => level === 2);
  assert.equal(points.length, 78);
  for (const point of points) {
    const lesson = active.find(({ id }) => id === point.taughtIn?.hsk);
    assert.ok(lesson, `${point.id} missing taughtIn.hsk`);
    const taughtPoints = [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])];
    assert.ok(taughtPoints.includes(point.id), `${point.id} not listed on ${lesson.id}`);
    const examples = new Set(point.examples);
    const graded = assembleLesson(lesson.id).filter((item) => "sentenceId" in item && examples.has(item.sentenceId));
    assert.ok(graded.length >= 4, `${point.id} has only ${graded.length} graded exercises`);
  }
});

test("HSK 2 progress integration: passing h2-u01 unlocks h2-u02, awards XP/streak, and preserves curriculumRev", () => {
  const hsk = trackById("hsk")!;
  const hsk1 = hsk.levels[0]!;
  const h2u01 = getUnit("h2-u01")!;
  const h2u02 = getUnit("h2-u02")!;
  const now = new Date("2026-11-30T12:00:00.000Z");

  let state = emptyProgress();
  assert.equal(unitUnlocked(h2u01, state.passed), false);
  for (const unit of hsk1.units) {
    for (const lesson of unit.lessons) {
      state = { ...state, passed: { ...state.passed, [lesson.id]: { at: now.toISOString(), ratio: 1 } } };
    }
  }
  assert.equal(unitUnlocked(h2u01, state.passed), true);
  assert.equal(unitUnlocked(h2u02, state.passed), false);

  for (const lesson of h2u01.lessons) {
    state = passNode(state, lesson.id, "lesson", { ratio: 1, correct: 5, itemIds: lessonTargets(lesson) }, now);
  }
  assert.equal(unitUnlocked(h2u02, state.passed), true);
  assert.equal(unitUnlocked(getUnit("h2-u03")!, state.passed), false);
  assert.equal(state.xpEvents.length, 4);
  assert.equal(state.streak.current, 1);
  assert.ok(lessonTargets(h2u01.lessons[0]!).every((id) => state.seen.some((row) => row.id === id)));

  const exported = parseProgressExport(serializeProgress(state, now.toISOString()));
  assert.ok(exported.ok);
  assert.equal(exported.data.curriculumRev, CURRICULUM_REVISION);
  assert.equal(unitUnlocked(h2u02, exported.data.passed), true);
  assert.deepEqual(normalizeProgress(exported.data).xpEvents, state.xpEvents);
});

test("HSK 3 (hsk3-2025) teaches all 507 syllabus entries in 22 units with readings and grammar", () => {
  const words = new Map(lexicon.words.map((word) => [word.id, word]));
  const hsk = trackById("hsk")!;
  const hsk1 = hsk.levels[0]!;
  const hsk2 = hsk.levels.find((level) => level.id === "hsk2-2025")!;
  const hsk3 = hsk.levels.find((level) => level.id === "hsk3-2025")!;
  assert.ok(hsk3);
  assert.equal(hsk3.units.length, 22);
  assert.equal(hsk3.units[0]!.requiresUnitId, hsk2.units.at(-1)!.id);

  const active = hsk3.units.flatMap((unit) => unit.lessons);
  assert.equal(active.length, 105);
  const allHskLessons = [...hsk1.units, ...hsk2.units, ...hsk3.units].flatMap((unit) => unit.lessons);
  const level3Indexes = allHskLessons.flatMap(lessonTargets).flatMap((id) => {
    const tags = words.get(id)?.tags;
    return tags?.hsk2025Level === 3 ? [tags.hsk2025Index] : [];
  });
  assert.equal(level3Indexes.length, 507);
  assert.equal(new Set(level3Indexes).size, 507);

  for (const [index, unit] of hsk3.units.entries()) {
    if (index > 0) assert.equal(unit.requiresUnitId, hsk3.units[index - 1]!.id, unit.id);
    assert.equal(unit.order, 30 + index, unit.id);
    // HSK 3 units hold 4-5 lessons, except h3-u21 which closes the word set in 3 lessons.
    assert.ok(unit.lessons.length >= 3 && unit.lessons.length <= 5, unit.id);
    const titles = unit.lessons.map((lesson) => lesson.title.es);
    assert.equal(new Set(titles).size, titles.length, unit.id);

    // Every unit must have at least one grammar point and a valid unit exam (>= 3 items).
    assert.ok(unit.lessons.some((lesson) => lesson.grammarPointId), `${unit.id} missing grammar point`);
    assert.ok(examItems(buildUnitExam(unit)).length >= 3, `${unit.id} unit exam too short`);

    const graded = readingsForUnit(unit.id).find((reading) => reading.id.startsWith("read3-"));
    assert.ok(graded, unit.id);
    assert.ok(graded.question, `${graded.id} missing comprehension question`);
    const length = graded.sentences.flatMap(({ hanzi }) => [...hanzi.matchAll(/\p{Script=Han}/gu)]).length;
    assert.ok(length >= 200 && length <= 400, `${graded.id}: ${length}`);
    assert.ok(knownRatio(graded, knownThrough(unit.id)) >= 0.98, graded.id);

    for (const lesson of unit.lessons) {
      assert.notEqual(lesson.title.es, unit.title.es, lesson.id);
      const count = lessonTargets(lesson).length;
      if (unit.id === "h3-u22") {
        assert.equal(count, 0, lesson.id);
      } else {
        assert.ok(count >= 3 && count <= 6, `${lesson.id} has ${count} target words`);
      }
      const assembled = assembleLesson(lesson.id);
      assert.ok(assembled.some(isGraded), `${lesson.id} has no graded items`);
    }
  }

  assert.ok(assembleLesson("h3-u22-l1").length >= 9);
  assert.ok(assembleLesson("h3-u17-l5").some(isGraded));

  const points = allGrammarPoints().filter(({ level }) => level === 3);
  assert.equal(points.length, 96);
  const hsk3Handwriting = readFileSync("data/official/hsk2025/handwriting-L3.txt", "utf8").trim().split(/\s+/);
  const hsk3Writing = new Set(active.flatMap((lesson) => lesson.writing ?? []));
  assert.deepEqual([...hsk3Writing].sort(), [...hsk3Handwriting].sort());
  for (const point of points) {
    const lesson = active.find(({ id }) => id === point.taughtIn?.hsk);
    assert.ok(lesson, `${point.id} missing taughtIn.hsk`);
    const taughtPoints = [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])];
    assert.ok(taughtPoints.includes(point.id), `${point.id} not listed on ${lesson.id}`);
    const examples = new Set(point.examples);
    const graded = assembleLesson(lesson.id).filter((item) => "sentenceId" in item && examples.has(item.sentenceId));
    assert.ok(graded.length >= 4, `${point.id} has only ${graded.length} graded exercises`);
  }
});

test("HSK 3 progress integration: passing h2-u11 unlocks h3-u01 and passing h3-u01 unlocks h3-u02", () => {
  const hsk = trackById("hsk")!;
  const priorUnits = [...hsk.levels[0]!.units, ...hsk.levels[1]!.units];
  const h3u01 = getUnit("h3-u01")!;
  const h3u02 = getUnit("h3-u02")!;
  const now = new Date("2026-12-01T12:00:00.000Z");

  let state = emptyProgress();
  assert.equal(unitUnlocked(h3u01, state.passed), false);
  for (const unit of priorUnits) {
    for (const lesson of unit.lessons) {
      state = { ...state, passed: { ...state.passed, [lesson.id]: { at: now.toISOString(), ratio: 1 } } };
    }
  }
  assert.equal(unitUnlocked(h3u01, state.passed), true);
  assert.equal(unitUnlocked(h3u02, state.passed), false);

  for (const lesson of h3u01.lessons) {
    state = passNode(state, lesson.id, "lesson", { ratio: 1, correct: 5, itemIds: lessonTargets(lesson) }, now);
  }
  assert.equal(unitUnlocked(h3u02, state.passed), true);
  assert.equal(unitUnlocked(getUnit("h3-u03")!, state.passed), false);
  assert.equal(state.xpEvents.length, h3u01.lessons.length);
  assert.equal(state.streak.current, 1);
  assert.ok(lessonTargets(h3u01.lessons[0]!).every((id) => state.seen.some((row) => row.id === id)));

  const exported = parseProgressExport(serializeProgress(state, now.toISOString()));
  assert.ok(exported.ok);
  assert.equal(exported.data.curriculumRev, CURRICULUM_REVISION);
  assert.equal(unitUnlocked(h3u02, exported.data.passed), true);
  assert.deepEqual(normalizeProgress(exported.data).xpEvents, state.xpEvents);
});
