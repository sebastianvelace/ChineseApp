import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import pronunciations from "../scripts/mandarin-pronunciations.json";
import { assembleLesson, assembleReview, lessonTargets } from "./assemble";
import { allUnits, characterCue, getLearnable, getSentence } from "./content";
import { allMockExams, buildUnitExam } from "./exam";
import { allGrammarHubs } from "./grammar";
import { allGuides } from "./guides";
import { mandarinClip } from "./mandarin-clips";
import courseIndex from "./mandarin-course-index.json";
import { allOralExams } from "./oral";
import { buildRound, SECTIONS } from "./pinyin-trainer";
import { allReadings, sentenceText } from "./readings";

test("the shipped Mandarin index matches the generated files", () => {
  const files = readdirSync("./public/audio/mandarin/course-v1").sort();
  assert.ok(courseIndex.length > 0);
  assert.deepEqual(files, courseIndex.map((key) => `${key}.mp3`));
  assert.equal(mandarinClip("outside the course"), undefined);
});

test("multiple course pronunciations of the same word resolve to distinct clips", () => {
  for (const [text, readings] of Object.entries(pronunciations)) {
    const variants = Object.keys(readings).map((pinyin) => mandarinClip(text, pinyin));
    assert.ok(variants.every(Boolean), text);
    assert.equal(new Set(variants).size, variants.length, text);
    assert.ok(variants.every((clip) => clip !== mandarinClip(text)), text);
  }
});

test("lessons, reviews, reading passages, pinyin drills and checkpoints resolve Mandarin audio", () => {
  const missing = new Set<string>();
  function requireClip(text?: string) {
    if (text && !mandarinClip(text)) missing.add(text);
  }

  const ids = new Set<string>();
  for (const unit of allUnits()) {
    const exercises = assembleReview(unit, unit.review);
    for (const lesson of unit.lessons) {
      for (const id of lessonTargets(lesson)) ids.add(id);
      exercises.push(...assembleLesson(lesson.id));
    }
    for (const exercise of exercises) {
      if ("itemId" in exercise && exercise.itemId) ids.add(exercise.itemId);
      if ("sentenceId" in exercise) requireClip(getSentence(exercise.sentenceId)?.hanzi);
      if (exercise.type === "teach" && exercise.exampleId) requireClip(getSentence(exercise.exampleId)?.hanzi);
      if (exercise.type === "stroke") requireClip(characterCue(exercise.char, exercise.itemId)?.context ?? exercise.char);
    }
    for (const section of buildUnitExam(unit).sections) {
      for (const item of section.items) requireClip(item.transcript?.hanzi);
    }
  }
  for (const id of ids) requireClip(getLearnable(id)?.hanzi);
  for (const reading of allReadings()) for (const sentence of reading.sentences) requireClip(sentenceText(sentence));
  for (const section of SECTIONS) {
    for (const question of buildRound(section, [...ids], "mandarin-audio")) {
      if ("speak" in question) requireClip(question.speak);
    }
  }
  for (const exam of allMockExams()) {
    for (const section of exam.sections) for (const item of section.items) requireClip(item.transcript?.hanzi);
  }
  for (const exam of allOralExams()) {
    for (const item of exam.items) {
      requireClip(item.transcript?.hanzi);
      requireClip(item.question?.hanzi);
      requireClip(item.model?.hanzi);
    }
  }
  for (const hub of allGrammarHubs()) for (const example of hub.examples) requireClip(example.zh);
  for (const guide of allGuides()) {
    for (const page of guide.pages) for (const item of page.items) {
      requireClip(item.say ?? (page.layout === "compare" ? item.label : undefined));
      for (const example of item.examples) requireClip(example.hanzi);
    }
  }
  assert.deepEqual([...missing].sort(), []);
});
