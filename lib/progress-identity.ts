import { canonicalContentId } from "./content-ids";
import { archivedUnits } from "./content";
import type { ProgressState } from "./progress-rules";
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
  return {
    ...state,
    seen: [...seen.values()],
    cards: [...cards.values()],
    passed: Object.fromEntries(passed),
    reviews: state.reviews.map((row) => ({ ...row, itemId: canonicalContentId(row.itemId) })),
  };
}
