import syllabusJson from "@/data/official/hsk2025/word-rows.json";
import lexiconJson from "@/content/lexicon/words.json";
import firstRevision from "@/content/legacy/h25-v1-lessons.json";
import { Rating } from "ts-fsrs";
import { canonicalContentId } from "./content-ids";
import { allTracks, allUnits, archivedUnits, trackById } from "./content";
import { resolveSyllabusRows } from "./hsk-syllabus";
import { MASTERED_STABILITY_DAYS } from "./srs";
import type { ProgressState, ReviewRow } from "./progress-rules";
import type { Unit } from "./types";

const syllabus: Record<number, readonly string[]> = syllabusJson;
const words = lexiconJson.words.filter(({ kind }) => kind === "hsk");
const rowsByLevel = new Map(Object.entries(syllabus).map(([key, rows]) => {
  const level = Number(key);
  return [level, resolveSyllabusRows(rows, words, level)] as const;
}));
const activeUnits = allUnits();
const archived = archivedUnits();
const lessonWords = ({ targetWordIds, supportTargetIds }: Unit["lessons"][number]) =>
  [...targetWordIds, ...supportTargetIds].map(canonicalContentId);
const unitsWithLessons = [...activeUnits, ...archived].map((unit) => ({
  unit,
  lessons: unit.lessons.map((lesson) => ({ id: lesson.id, words: lessonWords(lesson) })),
}));
const wordsByLesson = new Map(unitsWithLessons.flatMap(({ lessons }) => lessons.map(({ id, words }) => [id, words] as const)));
const oldLessonWords = new Map(Object.entries(firstRevision.lessons).flatMap(([id, words]) =>
  [[id, words], [id.replace(/^h25-/, "ev25-"), words]] as const));

export const publishedHskLevels = [...new Set(allTracks().flatMap(({ levels }) =>
  levels.filter(({ units, hskLevel }) => units.length && rowsByLevel.has(hskLevel)).map(({ hskLevel }) => hskLevel),
))].sort((a, b) => a - b);

function learnedWords(state: ProgressState, seen: ReadonlySet<string>): Set<string> {
  const learned = new Set<string>();
  for (const { id, nodeId } of state.seen) {
    const word = canonicalContentId(id);
    // Restored pre-reorder lesson exposures can outlive the old lesson's pass ID.
    if (wordsByLesson.get(nodeId)?.includes(word) || oldLessonWords.get(nodeId)?.includes(word)) learned.add(word);
  }
  for (const { unit, lessons } of unitsWithLessons) {
    const unitPassed = state.passed[unit.id] || state.passed[`unit-test:${unit.id}`];
    for (const { id, words } of lessons) {
      if (!unitPassed && !state.passed[id]) continue;
      for (const word of words) {
        // The thematic reorder reused lesson IDs. Require exposure evidence for newly assigned words.
        const old = oldLessonWords.get(id);
        if (!old || old.includes(word) || seen.has(word)) learned.add(word);
      }
    }
  }
  return learned;
}

function correctReviews(reviews: readonly ReviewRow[]): boolean {
  const attempts = new Map<string, { time: number; correct: boolean }>();
  for (const { id, at, rating, source } of reviews) {
    if (source === "lesson") continue;
    const time = Date.parse(at);
    if (!Number.isFinite(time)) continue;
    const correct = rating === Rating.Hard || rating === Rating.Good || rating === Rating.Easy;
    // A course review logs the same result under all three base card types.
    const key = source === "review" ? `review:${time}` : id;
    attempts.set(key, { time, correct: (attempts.get(key)?.correct ?? true) && correct });
  }
  const last = [...attempts.values()].sort((a, b) => a.time - b.time).slice(-3);
  return last.length === 3 && last.every(({ correct }) => correct);
}

export type HskWordProgress = {
  official: string;
  wordId?: string;
  practiceId?: string;
  lessonId?: string;
  learned: boolean;
  mastered: boolean;
};

export function hskProgress(state: ProgressState, level: number) {
  const rows = rowsByLevel.get(level) ?? [];
  const units = trackById(state.track)?.levels.find(({ hskLevel }) => hskLevel === level)?.units ?? [];
  const byWord = new Map(units.flatMap((unit) => unit.lessons.flatMap((lesson) =>
    lessonWords(lesson).map((word) => [word, { unitId: unit.id, lessonId: lesson.id }] as const))));
  const seen = new Set(state.seen.map(({ id }) => canonicalContentId(id)));
  const learned = learnedWords(state, seen);
  const stable = new Set(state.cards.filter(({ stability }) => stability >= MASTERED_STABILITY_DAYS)
    .map(({ itemId }) => canonicalContentId(itemId)));
  const practiceable = new Set(state.cards.filter(({ cardType }) => state.practice.cardTypes[cardType])
    .map(({ itemId }) => canonicalContentId(itemId)).filter((id) => seen.has(id)));
  const reviewsByWord = new Map<string, ReviewRow[]>();
  for (const row of state.reviews) {
    const id = canonicalContentId(row.itemId);
    const reviews = reviewsByWord.get(id) ?? [];
    reviews.push(row);
    reviewsByWord.set(id, reviews);
  }

  const totals = { learned: 0, mastered: 0, inReview: 0, unseen: 0, total: rows.length };
  const byUnit = new Map<string | undefined, HskWordProgress[]>();
  for (const { official, canonicalIds, variantIds } of rows) {
    const ids = [...canonicalIds, ...variantIds];
    const placement = ids.map((id) => byWord.get(id)).find((lesson) => lesson !== undefined);
    const entry: HskWordProgress = {
      official,
      wordId: canonicalIds[0],
      practiceId: ids.find((id) => practiceable.has(id)),
      lessonId: placement?.lessonId,
      learned: ids.some((id) => learned.has(id)),
      mastered: ids.some((id) => stable.has(id)) || correctReviews(ids.flatMap((id) => reviewsByWord.get(id) ?? [])),
    };
    if (entry.learned) totals.learned++;
    if (entry.mastered) totals.mastered++;
    else if (entry.learned || ids.some((id) => seen.has(id))) totals.inReview++;
    else totals.unseen++;
    const entries = byUnit.get(placement?.unitId) ?? [];
    entries.push(entry);
    byUnit.set(placement?.unitId, entries);
  }

  return {
    ...totals,
    units: units.map((unit) => {
      const words = byUnit.get(unit.id) ?? [];
      return {
        id: unit.id,
        title: unit.title,
        total: words.length,
        learned: words.filter((word) => word.learned).length,
        mastered: words.filter((word) => word.mastered).length,
        words,
      };
    }),
    unassigned: byUnit.get(undefined) ?? [],
  };
}
