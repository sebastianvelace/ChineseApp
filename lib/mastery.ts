import { Rating } from "ts-fsrs";
import { canonicalContentId } from "./content-ids";
import { wordSession, type QueueOptions } from "./practice-queue";
import { localDayFromIso, type ProgressState, type ReviewRow } from "./progress-rules";
import { MASTERED_STABILITY_DAYS, retrievability, type SavedCard } from "./srs";

/**
 * How well a word is held, from evidence that predicts long-term memory.
 *
 * - The percent is the FSRS-predicted chance of recalling the word today (mean over its practiced cards).
 *   It drops when you stop reviewing, because memory does.
 * - "Mastered" needs either FSRS stability of three weeks, or correct recall on three different days
 *   since the last miss. Correct answers on one day count once: recalling a word across separate
 *   sessions predicts retention far better than repeating it in one sitting (successive relearning,
 *   Rawson & Dunlosky). Lesson answers are the first exposure, so they do not count as recall days.
 */
export const MASTERY_DAYS = 3;

export type MasteryState = "unrated" | "progress" | "mastered";

export type WordMastery = {
  state: MasteryState;
  /** 0–100, or null when no card of the word has been reviewed yet. */
  percent: number | null;
  /** Distinct days with correct recall since the last miss, capped at MASTERY_DAYS. */
  days: number;
};

const isCorrect = (rating: number) => rating === Rating.Hard || rating === Rating.Good || rating === Rating.Easy;

/** Days with correct recall since the most recent miss. */
export function recallDays(reviews: readonly ReviewRow[]): number {
  // A course review logs the same answer under several card types at the same instant: one attempt.
  const attempts = new Map<string, { time: number; at: string; correct: boolean }>();
  for (const { id, at, rating, source } of reviews) {
    if (source === "lesson") continue;
    const time = Date.parse(at);
    if (!Number.isFinite(time)) continue;
    const key = source === "review" ? `review:${time}` : id;
    attempts.set(key, { time, at, correct: (attempts.get(key)?.correct ?? true) && isCorrect(rating) });
  }
  const days = new Set<string>();
  for (const attempt of [...attempts.values()].sort((a, b) => a.time - b.time)) {
    if (!attempt.correct) days.clear();
    else days.add(localDayFromIso(attempt.at));
  }
  return days.size;
}

/** Mastery of one word, given every id it goes by (variants share the word). */
export function wordMastery(
  itemIds: readonly string[],
  cards: readonly SavedCard[],
  reviews: readonly ReviewRow[],
  now = new Date(),
): WordMastery {
  const ids = new Set(itemIds.map(canonicalContentId));
  const own = cards.filter(({ itemId }) => ids.has(canonicalContentId(itemId)));
  const values = own.map((card) => retrievability(card, now)).filter((value): value is number => value !== null);
  const percent = values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) : null;
  const days = Math.min(MASTERY_DAYS, recallDays(reviews.filter(({ itemId }) => ids.has(canonicalContentId(itemId)))));
  const stable = own.some(({ stability }) => stability >= MASTERED_STABILITY_DAYS);
  const state: MasteryState = stable || days >= MASTERY_DAYS ? "mastered" : percent === null && days === 0 ? "unrated" : "progress";
  return { state, percent, days };
}

/** Below this chance of recall a word counts as weak, and "Review my weakest" is offered. */
export const WEAK_PERCENT = 85;

/** A practiced, unmastered word whose chance of recall has dropped under WEAK_PERCENT. */
export function isWeak(mastery: WordMastery): boolean {
  return mastery.state === "progress" && mastery.percent !== null && mastery.percent < WEAK_PERCENT;
}

/** Lowest first: the words to rescue. Unrated words go last, they have nothing to rescue yet. */
export function weakestFirst<T extends { mastery: WordMastery }>(rows: readonly T[]): T[] {
  const rank = ({ mastery }: T) => (mastery.state === "unrated" ? 101 : mastery.percent ?? 100);
  return [...rows].sort((a, b) => rank(a) - rank(b));
}

function groupByWord<T extends { itemId: string }>(rows: readonly T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const id = canonicalContentId(row.itemId);
    const group = groups.get(id);
    if (group) group.push(row);
    else groups.set(id, [row]);
  }
  return groups;
}

/** Mastery for many words at once: cards and reviews are grouped by word a single time. */
export function masteryLookup(cards: readonly SavedCard[], reviews: readonly ReviewRow[], now = new Date()) {
  const cardsByWord = groupByWord(cards);
  const reviewsByWord = groupByWord(reviews);
  return (itemIds: readonly string[]): WordMastery => {
    const ids = [...new Set(itemIds.map(canonicalContentId))];
    return wordMastery(ids, ids.flatMap((id) => cardsByWord.get(id) ?? []), ids.flatMap((id) => reviewsByWord.get(id) ?? []), now);
  };
}

/**
 * "Review my weakest": the seen words with the lowest chance of recall (mastered words left out),
 * their cards interleaved so the same word does not come twice in a row.
 */
export function weakestQueue(
  state: Pick<ProgressState, "cards" | "reviews" | "seen">,
  now = new Date(),
  options: QueueOptions = {},
  words = 8,
  limit = 12,
): SavedCard[] {
  const masteryOf = masteryLookup(state.cards, state.reviews, now);
  const seenIds = [...new Set(state.seen.map(({ id }) => id))];
  const ranked = weakestFirst(seenIds.map((itemId) => ({ itemId, mastery: masteryOf([itemId]) })))
    .filter(({ mastery }) => mastery.state === "progress")
    .slice(0, words);
  const pools = ranked.map(({ itemId }) => wordSession(state.cards, itemId, options, now));
  const picked: SavedCard[] = [];
  for (let round = 0; picked.length < limit && pools.some((pool) => pool.length > round); round++) {
    for (const pool of pools) {
      if (picked.length >= limit) break;
      if (pool[round]) picked.push(pool[round]);
    }
  }
  return picked;
}
