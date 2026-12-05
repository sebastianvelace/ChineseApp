import assert from "node:assert/strict";
import { test } from "node:test";
import { Rating } from "ts-fsrs";
import previousOrder from "@/content/legacy/h25-v1-lessons.json";
import { canonicalContentId } from "./content-ids";
import { findLesson, getUnit } from "./content";
import { hskProgress, publishedHskLevels } from "./hsk-progress";
import { addWordToReview, emptyProgress, passNode, type ReviewRow } from "./progress-rules";
import { normalizeProgress, parseProgressExport } from "./progress-schema";
import { freshCard, MASTERED_STABILITY_DAYS } from "./srs";

const now = new Date("2026-11-29T19:00:00.000Z");
const at = now.toISOString();
const pass = { at, ratio: 1 };
const learnedId = "w-你好-ni3hao3";
const card = (id: string, stability: number) => ({ ...freshCard(id, "meaning", "2026-11-29", now), stability });

test("fresh HSK 1 progress has 300 rows and all words are unseen", () => {
  const state = emptyProgress();
  const progress = hskProgress(state, 1);
  assert.deepEqual([progress.mastered, progress.learned, progress.inReview, progress.unseen, progress.total], [0, 0, 0, 300, 300]);
  assert.equal(progress.units.reduce((n, unit) => n + unit.total, 0), 300);
  assert.equal(progress.unassigned.length, 0);
  assert.ok(publishedHskLevels.includes(1));
  assert.equal(hskProgress(state, 2).total, 204);
  assert.equal(hskProgress(state, 3).total, 507);
});

test("syllabus rows taught as earlier support words are credited, and homograph numbers stay out of labels", () => {
  const level2 = hskProgress(emptyProgress(), 2);
  assert.equal(level2.unassigned.length, 0);
  const earlier = level2.earlier.map(({ hanzi }) => hanzi);
  for (const hanzi of ["比", "等", "走", "下面", "后面"]) assert.ok(earlier.includes(hanzi), hanzi);
  assert.ok(level2.earlier.every(({ wordId }) => wordId));
  assert.equal(hskProgress(emptyProgress(), 3).unassigned.length, 0);
});

test("a passed lesson counts in either track, while a reader word only counts in review", () => {
  const unit = getUnit("h25-u01")!;
  const lesson = unit.lessons[0];
  const passed = passNode(emptyProgress(), lesson.id, "lesson", { ratio: 1, correct: 5, itemIds: lesson.targetWordIds }, now);
  const state = addWordToReview(passed, "w-我-wo3", "read-name", now);
  const progress = hskProgress({ ...state, track: "everyday" }, 1);
  assert.equal(progress.learned, 4);
  assert.equal(progress.inReview, 5);
  assert.equal(progress.unseen, 295);
  assert.equal(progress.units[0].id, "ev3-u01");
  assert.equal(progress.units[0].learned, 4);
  assert.equal(progress.units[0].words.find(({ wordId }) => wordId === learnedId)?.practiceId, learnedId);
  assert.equal(progress.units[0].words.find(({ wordId }) => wordId === "w-我-wo3")?.learned, false);
});

test("importing v2 resolves old IDs and partial archived lesson passes", () => {
  const legacyId = "hsk1-w001";
  const itemId = canonicalContentId(legacyId);
  const archive = findLesson("hsk1-u01-l1")!;
  const item = parseProgressExport(JSON.stringify({ format: "hanlu-progress", version: 2, progress: {
    schemaVersion: 2, passed: { [archive.lesson.id]: pass }, cards: [card(legacyId, 21)],
  } }));
  assert.ok(item.ok);
  const progress = hskProgress(item.data, 1);
  const canonical = hskProgress({ ...item.data, cards: [card(itemId, 21)] }, 1);
  assert.deepEqual(progress, canonical);
  assert.equal(progress.mastered, 1);
  assert.ok(progress.learned > 0);
});

test("restored lesson passes count their original words after the course reorder", () => {
  const lessonId = "h25-u02-l1";
  const originalIds = previousOrder.lessons[lessonId];
  const current = findLesson(lessonId)!.lesson;
  const state = normalizeProgress({ schemaVersion: 3, curriculumRev: 1, passed: { [lessonId]: pass } });
  const progress = hskProgress(state, 1);
  const learned = progress.units.flatMap((unit) => unit.words.filter((word) => word.learned).map((word) => word.wordId));
  assert.ok(current.targetWordIds.some((id) => !originalIds.includes(id)));
  assert.deepEqual(new Set(learned), new Set(originalIds));
});

test("mastery uses the FSRS stability boundary or correct recall on three different days", () => {
  const state = emptyProgress();
  const rating = (number: number, value: Rating = Rating.Good, source: ReviewRow["source"] = "practice"): ReviewRow => ({
    id: `review-${number}`, itemId: learnedId, cardType: "meaning", source, rating: value, at: new Date(+now + number * 86_400_000).toISOString(),
  });
  assert.equal(hskProgress({ ...state, cards: [card(learnedId, MASTERED_STABILITY_DAYS - 0.01)] }, 1).mastered, 0);
  assert.equal(hskProgress({ ...state, cards: [card(learnedId, MASTERED_STABILITY_DAYS)] }, 1).mastered, 1);
  assert.equal(hskProgress({ ...state, reviews: [rating(0), rating(1, Rating.Hard), rating(2, Rating.Easy)] }, 1).mastered, 1);
  assert.equal(hskProgress({ ...state, reviews: [rating(3, Rating.Again), rating(0), rating(1), rating(2)] }, 1).mastered, 0);
  assert.equal(hskProgress({ ...state, reviews: [rating(0), rating(1), rating(2, Rating.Good, "lesson")] }, 1).mastered, 0);
  // Three correct answers in one sitting are not three days of recall.
  const sameDay = [0, 1, 2].map((minute) => ({ ...rating(minute), at: new Date(+now + minute * 60000).toISOString() }));
  assert.equal(hskProgress({ ...state, reviews: sameDay }, 1).mastered, 0);
  const courseReview = rating(0, Rating.Good, "review");
  const mirrored: ReviewRow[] = [courseReview, { ...courseReview, id: "pinyin", cardType: "pinyin" }, { ...courseReview, id: "hanzi", cardType: "hanzi" }];
  assert.equal(hskProgress({ ...state, reviews: mirrored }, 1).mastered, 0);
});

test("variants share one syllabus row and support words and different readings are excluded", () => {
  const state = { ...emptyProgress(), cards: [
    card("w-没有-mei2you3", 30), card("sup-mei", 25), card("w-只-zhi3", 24), card("w-只-zhi1", 23), card("sup-li3", 26), card("hsk1-w005", 30),
  ] };
  const progress = hskProgress(state, 1);
  assert.equal(progress.mastered, 2);
  const mastered = progress.units.flatMap((unit) => unit.words.filter((word) => word.mastered).map((word) => word.official));
  assert.deepEqual(new Set(mastered), new Set(["没（有）", "只"]));
  assert.equal(hskProgress({ ...state, cards: [card("sup-mei", 25)] }, 1).mastered, 1);
});

test("HSK 3 is published in progress rings with 507 syllabus rows across 22 units", () => {
  assert.deepEqual(publishedHskLevels, [1, 2, 3]);
  const base = emptyProgress();
  const h3 = hskProgress(base, 3);
  assert.equal(h3.total, 507);
  assert.equal(h3.units.length, 22);
  assert.equal(h3.learned, 0);
  const afterU1 = passNode(base, "h3-u01-l1", "lesson", { ratio: 1, correct: 6, itemIds: ["w-班级-ban1ji2"] }, now);
  const updated = hskProgress(afterU1, 3);
  assert.ok(updated.learned >= 1);
});
