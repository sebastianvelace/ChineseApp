import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";

export type CardType = "meaning" | "pinyin" | "hanzi" | "listen" | "write";

export type SavedCard = {
  itemId: string;
  cardType: CardType;
  introducedOn: string;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review: string | null;
};

export const DEFAULT_RETENTION = 0.9;
export const MASTERED_STABILITY_DAYS = 21;
const schedulers = new Map<number, ReturnType<typeof fsrs>>();

function schedulerFor(retention: number) {
  let scheduler = schedulers.get(retention);
  if (!scheduler) {
    scheduler = fsrs({ request_retention: retention, enable_fuzz: false });
    schedulers.set(retention, scheduler);
  }
  return scheduler;
}

export function cardKey(card: Pick<SavedCard, "itemId" | "cardType">): string {
  return `${card.itemId}:${card.cardType}`;
}

function toCard(saved: SavedCard): Card {
  return {
    due: new Date(saved.due),
    stability: saved.stability,
    difficulty: saved.difficulty,
    elapsed_days: saved.elapsed_days,
    scheduled_days: saved.scheduled_days,
    learning_steps: saved.learning_steps,
    reps: saved.reps,
    lapses: saved.lapses,
    state: saved.state,
    last_review: saved.last_review ? new Date(saved.last_review) : undefined,
  };
}

function fromCard(saved: SavedCard, card: Card): SavedCard {
  return {
    ...saved,
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.toISOString() : null,
  };
}

/**
 * FSRS-predicted probability (0–1) of recalling this card now. Null for a card never reviewed:
 * there is no memory to measure yet.
 */
export function retrievability(saved: SavedCard, now = new Date()): number | null {
  if (!saved.last_review || saved.reps === 0 || saved.stability <= 0) return null;
  const value = schedulerFor(DEFAULT_RETENTION).get_retrievability(toCard(saved), now, false);
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : null;
}

export function freshCard(itemId: string, cardType: CardType, introducedOn: string, due: Date): SavedCard {
  const card = createEmptyCard(due);
  card.due = due;
  return fromCard({ itemId, cardType, introducedOn, due: due.toISOString(), stability: 0, difficulty: 0, elapsed_days: 0, scheduled_days: 0, learning_steps: 0, reps: 0, lapses: 0, state: 0, last_review: null }, card);
}

/** Default grade for an auto-checked answer. The learner can still move a right answer to Hard or Easy. */
export function practiceRating(ok: boolean): Grade {
  return ok ? Rating.Good : Rating.Again;
}

/** Stroke quiz grade: clean → Good, a few slips → Hard, many slips or gave up → Again. */
export function writingRating(mistakes: number, gaveUp: boolean): Grade {
  if (gaveUp || mistakes > 3) return Rating.Again;
  if (mistakes > 0) return Rating.Hard;
  return Rating.Good;
}

export function rateCard(saved: SavedCard, rating: Grade, now = new Date(), retention = DEFAULT_RETENTION): SavedCard {
  const next = schedulerFor(retention).next(toCard(saved), now, rating);
  return fromCard(saved, next.card);
}

export type LessonRating = { itemId: string; rating: 1 | 2 | 3 };

export function gradedItemIds(item: { type: string; itemId?: string; itemIds?: string[] }): string[] {
  if (item.type === "match") return item.itemIds ?? [];
  if (item.type === "teach" || item.type === "teach-set" || item.type === "line" || item.type === "build") return [];
  return item.itemId ? [item.itemId] : [];
}

export function lessonRatings(outcomes: { itemId: string; ok: boolean }[]): LessonRating[] {
  const missed = new Set(outcomes.filter((row) => !row.ok).map((row) => row.itemId));
  return outcomes.map((row) => ({
    itemId: row.itemId,
    rating: !row.ok ? 1 : missed.has(row.itemId) ? 2 : 3,
  }));
}

export function applyLessonRatings(cards: SavedCard[], ratings: LessonRating[], retention = DEFAULT_RETENTION): SavedCard[] {
  let next = cards;
  for (const row of ratings) {
    const grade = row.rating === 1 ? 1 : row.rating === 2 ? 2 : 3;
    next = next.map((card) => (card.itemId === row.itemId ? rateCard(card, grade as Grade, new Date(), retention) : card));
  }
  return next;
}

export function isDue(saved: SavedCard, now?: Date): boolean {
  const at = now ?? new Date();
  return new Date(saved.due).getTime() <= at.getTime();
}
