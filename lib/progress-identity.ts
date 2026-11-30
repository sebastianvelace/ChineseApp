import { canonicalContentId } from "./content-ids";
import legacyLessons from "@/content/legacy/h25-v1-lessons.json";
import { allUnits, archivedUnits } from "./content";
import { CURRICULUM_REVISION, type ProgressState } from "./progress-rules";
import { cardKey, type SavedCard } from "./srs";

/** Keep the FSRS schedule based on the latest review, breaking ties by review count. */
export function newerCard(a: SavedCard, b: SavedCard): SavedCard {
  const left = a.last_review ?? "";
  const right = b.last_review ?? "";
  if (left !== right) return left > right ? a : b;
  return b.reps > a.reps ? b : a;
}

export function combinePass(a: ProgressState["passed"][string], b: ProgressState["passed"][string]) {
  const ratio = Math.max(a.ratio ?? -1, b.ratio ?? -1);
  return { at: a.at <= b.at ? a.at : b.at, ratio: ratio < 0 ? null : ratio };
}

/** v2 content IDs can also occur in mixed exports from devices at different versions. */
export function migrateContentIds(state: ProgressState): ProgressState {
  const seen = new Map<string, ProgressState["seen"][number]>();
  for (const row of state.seen) {
    const id = canonicalContentId(row.id);
    const existing = seen.get(id);
    if (!existing || row.at < existing.at) seen.set(id, { ...row, id, nodeId: canonicalContentId(row.nodeId) });
  }
  const cards = new Map<string, SavedCard>();
  for (const row of state.cards) {
    const card = { ...row, itemId: canonicalContentId(row.itemId) };
    const key = cardKey(card);
    const existing = cards.get(key);
    cards.set(key, existing ? newerCard(existing, card) : card);
  }
  const passed = new Map<string, ProgressState["passed"][string]>();
  for (const [legacyId, row] of Object.entries(state.passed)) {
    const id = canonicalContentId(legacyId);
    const existing = passed.get(id);
    passed.set(id, existing ? combinePass(existing, row) : row);
  }
  for (const unit of archivedUnits()) {
    if (unit.levelId === "everyday-2025") continue;
    const completedLessons = unit.lessons.every((lesson) => passed.has(lesson.id));
    const unitPass = passed.get(unit.id) ?? passed.get(`unit-test:${unit.id}`) ??
      (completedLessons ? passed.get(unit.lessons.at(-1)?.id ?? "") : undefined);
    if (!unitPass) continue;
    for (const lesson of unit.lessons) {
      const evidence = passed.get(lesson.id) ?? unitPass;
      for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) {
        if (!seen.has(id)) seen.set(id, { id, at: evidence.at, nodeId: lesson.id });
      }
    }
  }
  if (state.curriculumRev < 2) restoreFirstRevision(passed, seen);
  if (state.curriculumRev < 3) restoreEverydayRoute(state.curriculumRev, passed, seen);
  return {
    ...state,
    curriculumRev: CURRICULUM_REVISION,
    seen: [...seen.values()],
    cards: [...cards.values()],
    passed: Object.fromEntries(passed),
    reviews: state.reviews.map((row) => ({ ...row, itemId: canonicalContentId(row.itemId) })),
  };
}

const FIRST_REVISION = legacyLessons.lessons as Record<string, string[]>;
/** Old merged units: both halves must be complete before the merged unit counts as complete. */
const MERGED_FROM: Record<string, string[]> = { "17": ["17", "18"], "18": ["19", "20"] };

function oldLessonIds(prefix: string, unit: string): string[] {
  return Object.keys(FIRST_REVISION).filter((id) => id.startsWith(`h25-u${unit}-`)).map((id) => id.replace("h25-", `${prefix}-`));
}

/**
 * The 2025 course was reordered by theme (revision 2). A learner who passed lessons under the first
 * order keeps every word those lessons taught, and a unit they finished stays finished. Passes of
 * merged units only carry over when both old halves were done, so no new content is skipped by mistake.
 */
function restoreFirstRevision(passed: Map<string, ProgressState["passed"][string]>, seen: Map<string, ProgressState["seen"][number]>) {
  const evidence = new Map<string, ProgressState["passed"][string]>();
  for (const prefix of ["h25", "ev25"]) {
    for (const id of Object.keys(FIRST_REVISION)) {
      const lessonId = id.replace("h25-", `${prefix}-`);
      const pass = passed.get(lessonId);
      if (!pass) continue;
      evidence.set(lessonId, pass);
      for (const word of FIRST_REVISION[id] ?? []) {
        if (!seen.has(word)) seen.set(word, { id: word, at: pass.at, nodeId: lessonId });
      }
    }
  }
  for (const unit of [...allUnits(), ...archivedUnits()].filter((row) => /^(h25|ev25)-u\d+$/.test(row.id))) {
    const [prefix, number] = unit.id.split("-u") as [string, string];
    const merged = MERGED_FROM[number];
    const sources = (merged ?? [number]).map((n) => oldLessonIds(prefix, n.padStart(2, "0")));
    const done = sources.every((ids) => ids.length > 0 && ids.every((id) => evidence.has(id)));
    if (merged) for (const lesson of unit.lessons) passed.delete(lesson.id);
    if (!done) continue;
    const at = [...sources.flat()].map((id) => evidence.get(id)!.at).sort().at(-1)!;
    for (const lesson of unit.lessons) if (!passed.has(lesson.id)) passed.set(lesson.id, { at, ratio: null });
  }
}

/** Credit only new lessons whose entire vocabulary was covered on an earlier Everyday route. */
function restoreEverydayRoute(revision: number, passed: Map<string, ProgressState["passed"][string]>, seen: Map<string, ProgressState["seen"][number]>) {
  const known = new Map<string, string>();
  for (const { id, at, nodeId } of seen.values()) {
    if (/^ev(?:25)?-u\d+-l\d+$/.test(nodeId)) known.set(id, at);
  }
  if (revision >= 2) {
    for (const unit of archivedUnits().filter((row) => row.levelId === "everyday-2025")) {
      const unitPass = passed.get(unit.id) ?? passed.get(`unit-test:${unit.id}`);
      for (const lesson of unit.lessons) {
        const pass = passed.get(lesson.id) ?? unitPass;
        if (!pass) continue;
        const targets = [...lesson.targetWordIds, ...lesson.supportTargetIds];
        const old = FIRST_REVISION[lesson.id.replace(/^ev25-/, "h25-")] ?? [];
        const reused = old.some((id) => seen.get(id)?.nodeId === lesson.id && !targets.includes(id));
        for (const id of targets) {
          // A previously migrated revision 1 stamp may have the same lesson ID but different words.
          if (reused && !seen.has(id)) continue;
          if (!seen.has(id)) seen.set(id, { id, at: pass.at, nodeId: lesson.id });
          if (!known.has(id)) known.set(id, pass.at);
        }
      }
    }
  }
  for (const unit of allUnits().filter((row) => row.levelId === "everyday-situations-2025")) {
    for (const lesson of unit.lessons) {
      const stamps = [...lesson.targetWordIds, ...lesson.supportTargetIds].map((id) => known.get(id));
      if (!passed.has(lesson.id) && stamps.length && stamps.every((at) => at !== undefined)) {
        passed.set(lesson.id, { at: stamps.sort().at(-1)!, ratio: null });
      }
    }
  }
}
