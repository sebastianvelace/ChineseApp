import { cardKey, freshCard, isDue, type CardType, type SavedCard } from "./srs";

export const NEW_CARD_CAP = 10;
export const SESSION_CAP = 20;

const TYPE_ORDER: CardType[] = ["meaning", "pinyin", "hanzi", "listen", "write"];
const BASE_TYPES: CardType[] = ["meaning", "pinyin", "hanzi"];

export type SeenStamp = { id: string; at: string };

export function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 00:05 on the next local calendar day, stored as UTC. */
export function nextMorning(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + 1, 0, 5, 0, 0);
  return date.toISOString();
}

function seenIndex(seen: SeenStamp[]): Map<string, { at: string; index: number }> {
  return new Map(seen.map((row, index) => [row.id, { at: row.at, index }]));
}

function compareIntroduced(a: SavedCard, b: SavedCard, seen: Map<string, { at: string; index: number }>): number {
  const left = seen.get(a.itemId);
  const right = seen.get(b.itemId);
  const byTime = (left?.at ?? "\uffff").localeCompare(right?.at ?? "\uffff");
  if (byTime) return byTime;
  const byIndex = (left?.index ?? Number.MAX_SAFE_INTEGER) - (right?.index ?? Number.MAX_SAFE_INTEGER);
  if (byIndex) return byIndex;
  return TYPE_ORDER.indexOf(a.cardType) - TYPE_ORDER.indexOf(b.cardType);
}

export function rankNewCards(cards: SavedCard[], seen: SeenStamp[]): SavedCard[] {
  const index = seenIndex(seen);
  return [...cards].sort((a, b) => compareIntroduced(a, b, index));
}

/**
 * Lesson ratings schedule every new card within minutes. Keep the ten oldest
 * (by first-seen time, then meaning → pinyin → hanzi) and park the rest at
 * 00:05 tomorrow so Practice does not meet an 11th new card today.
 */
export function deferExtraNewCards(cards: SavedCard[], seen: SeenStamp[], day: string, cap = NEW_CARD_CAP): SavedCard[] {
  const ranked = rankNewCards(cards.filter((card) => card.introducedOn === day), seen);
  const wait = new Set(ranked.slice(cap).map(cardKey));
  if (wait.size === 0) return cards;
  const due = nextMorning(day);
  return cards.map((card) => (wait.has(cardKey(card)) ? { ...card, due } : card));
}

export type QueueOptions = {
  /** Card types to include. Defaults to meaning, pinyin, hanzi. */
  types?: CardType[];
  newPerDay?: number;
  sessionSize?: number;
  /** Items that may get cards on first answer (listen, write) when none is stored yet. */
  eligible?: (itemId: string, type: CardType) => boolean;
};

/**
 * Unsaved cards for enabled types a seen word has no card for yet.
 * They count as new today and are saved when first answered.
 */
export function virtualCards(cards: SavedCard[], seen: SeenStamp[], options: QueueOptions, now: Date): SavedCard[] {
  const types = (options.types ?? BASE_TYPES).filter((type) => !BASE_TYPES.includes(type));
  if (!types.length || !options.eligible) return [];
  const have = new Set(cards.map(cardKey));
  const day = localDay(now);
  const out: SavedCard[] = [];
  for (const row of seen) {
    for (const type of types) {
      if (have.has(`${row.id}:${type}`) || !options.eligible(row.id, type)) continue;
      if (!cards.some((card) => card.itemId === row.id)) continue;
      out.push(freshCard(row.id, type, day, now));
    }
  }
  return out;
}

function byType(types: CardType[]) {
  return (a: SavedCard, b: SavedCard) => types.indexOf(a.cardType) - types.indexOf(b.cardType);
}

/** One word's cards in type order, even when none are due. */
export function wordSession(cards: SavedCard[], itemId: string, options: QueueOptions = {}, now = new Date()): SavedCard[] {
  const types = options.types ?? BASE_TYPES;
  const stored = cards.filter((card) => card.itemId === itemId && types.includes(card.cardType));
  const extra = virtualCards(cards, [{ id: itemId, at: now.toISOString() }], options, now);
  return [...stored, ...extra].sort(byType(TYPE_ORDER));
}

export function practiceQueue(cards: SavedCard[], seen: SeenStamp[], now = new Date(), options: QueueOptions = {}): SavedCard[] {
  const types = options.types ?? BASE_TYPES;
  const newCap = options.newPerDay ?? NEW_CARD_CAP;
  const size = options.sessionSize ?? SESSION_CAP;
  const day = localDay(now);
  const seenIds = new Set(seen.map((row) => row.id));
  const due = cards.filter((card) => types.includes(card.cardType) && seenIds.has(card.itemId) && isDue(card, now));
  const introduced = due.filter((card) => card.introducedOn === day);
  const reviews = due.filter((card) => card.introducedOn !== day);
  const allowed = new Set(rankNewCards(introduced, seen).slice(0, newCap).map(cardKey));
  const storedToday = cards.filter((card) => types.includes(card.cardType) && card.introducedOn === day).length;
  const room = Math.max(0, newCap - storedToday);
  const extra = rankNewCards(virtualCards(cards, seen, options, now), seen).slice(0, room);
  return [...reviews, ...introduced.filter((card) => allowed.has(cardKey(card))), ...extra]
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime() || TYPE_ORDER.indexOf(a.cardType) - TYPE_ORDER.indexOf(b.cardType))
    .slice(0, size);
}

function seenCards(cards: SavedCard[], seen: SeenStamp[], options: QueueOptions) {
  const types = options.types ?? BASE_TYPES;
  const seenIds = new Set(seen.map((row) => row.id));
  return cards.filter((card) => types.includes(card.cardType) && seenIds.has(card.itemId));
}

/** When the next card comes due (ms since the epoch), or null when none is waiting for a later time. */
export function nextReviewAt(cards: SavedCard[], seen: SeenStamp[], now = new Date(), options: QueueOptions = {}): number | null {
  const later = seenCards(cards, seen, options).map((card) => new Date(card.due).getTime()).filter((time) => time > now.getTime());
  return later.length ? Math.min(...later) : null;
}

/** "Practice anyway": the cards that will come due soonest, for a learner with nothing due. */
export function extraPractice(cards: SavedCard[], seen: SeenStamp[], now = new Date(), options: QueueOptions = {}): SavedCard[] {
  const size = options.sessionSize ?? SESSION_CAP;
  return seenCards(cards, seen, options)
    .filter((card) => !isDue(card, now))
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime() || TYPE_ORDER.indexOf(a.cardType) - TYPE_ORDER.indexOf(b.cardType))
    .slice(0, size);
}

/** "3 min", "2 h" or "4 d" until a time, for "next review in …". */
export function untilText(at: number, now: number): string {
  const minutes = Math.max(1, Math.round((at - now) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours} h` : `${Math.round(hours / 24)} d`;
}
