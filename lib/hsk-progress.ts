import syllabusJson from "@/data/official/hsk2025/word-rows.json";
import lexiconJson from "@/content/lexicon/words.json";
import firstRevision from "@/content/legacy/h25-v1-lessons.json";
import { canonicalContentId } from "./content-ids";
import { allTracks, allUnits, archivedUnits, trackById } from "./content";
import { resolveSyllabusRows, syllabusForms } from "./hsk-syllabus";
import { masteryLookup, type WordMastery } from "./mastery";
import type { ProgressState } from "./progress-rules";
import type { Unit } from "./types";

const syllabus: Record<number, readonly string[]> = syllabusJson;
const words = lexiconJson.words.filter(({ kind }) => kind === "hsk");
const rowsByLevel = new Map(Object.entries(syllabus).map(([key, rows]) => {
  const level = Number(key);
  return [level, resolveSyllabusRows(rows, words, level)] as const;
}));
const wordIdsByHanzi = new Map<string, string[]>();
for (const { id, hanzi } of lexiconJson.words) wordIdsByHanzi.set(hanzi, [...(wordIdsByHanzi.get(hanzi) ?? []), id]);
const EARLIER = "earlier";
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

export type HskWordProgress = {
  official: string;
  /** The spelling to show: the syllabus row without its homograph number (等1 → 等). */
  hanzi: string;
  wordId?: string;
  practiceId?: string;
  lessonId?: string;
  learned: boolean;
  mastered: boolean;
  mastery: WordMastery;
};

export function hskProgress(state: ProgressState, level: number, now = new Date()) {
  const rows = rowsByLevel.get(level) ?? [];
  const levels = trackById(state.track)?.levels ?? [];
  const units = levels.find(({ hskLevel }) => hskLevel === level)?.units ?? [];
  const placements = (list: readonly Unit[], group?: string) => list.flatMap((unit) => unit.lessons.flatMap((lesson) =>
    lessonWords(lesson).map((word) => [word, { unitId: group ?? unit.id, lessonId: lesson.id }] as const)));
  // Earlier levels go first so this level's own lessons win.
  const byWord = new Map([
    ...placements(levels.filter(({ hskLevel }) => hskLevel < level).flatMap(({ units }) => units), EARLIER),
    ...placements(units),
  ]);
  const seen = new Set(state.seen.map(({ id }) => canonicalContentId(id)));
  const learned = learnedWords(state, seen);
  const masteryOf = masteryLookup(state.cards, state.reviews, now);
  const practiceable = new Set(state.cards.filter(({ cardType }) => state.practice.cardTypes[cardType])
    .map(({ itemId }) => canonicalContentId(itemId)).filter((id) => seen.has(id)));

  const totals = { learned: 0, mastered: 0, inReview: 0, unseen: 0, total: rows.length };
  const byUnit = new Map<string | undefined, HskWordProgress[]>();
  for (const { official, canonicalIds, variantIds } of rows) {
    // Some syllabus rows (比, 等, 走…) are taught as support words, not as their own HSK entry: credit that word.
    const support = canonicalIds.length ? [] : syllabusForms(official).flatMap((form) => wordIdsByHanzi.get(form) ?? []).slice(0, 1);
    const ids = [...canonicalIds, ...variantIds, ...support];
    const placement = ids.map((id) => byWord.get(id)).find((lesson) => lesson !== undefined);
    const entry: HskWordProgress = {
      official,
      hanzi: syllabusForms(official)[0] ?? official,
      wordId: canonicalIds[0] ?? support[0],
      practiceId: ids.find((id) => practiceable.has(id)),
      lessonId: placement?.lessonId,
      learned: ids.some((id) => learned.has(id)),
      mastered: false,
      mastery: masteryOf(ids),
    };
    entry.mastered = entry.mastery.state === "mastered";
    if (entry.learned) totals.learned++;
    if (entry.mastered) totals.mastered++;
    else if (entry.learned || ids.some((id) => seen.has(id))) totals.inReview++;
    else totals.unseen++;
    // A support word met outside this level's units was taught earlier on the path.
    const group = placement?.unitId ?? (support.length ? EARLIER : undefined);
    const entries = byUnit.get(group) ?? [];
    entries.push(entry);
    byUnit.set(group, entries);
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
    /** Words the course does not teach yet. */
    /** Words of this level the course already teaches in an earlier level. */
    earlier: byUnit.get(EARLIER) ?? [],
    unassigned: byUnit.get(undefined) ?? [],
  };
}
