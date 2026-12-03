import { Rating } from "ts-fsrs";
import { getLearnable } from "./content";
import { wordSession, type QueueOptions } from "./practice-queue";
import type { ProgressState } from "./progress-rules";
import type { CardType, SavedCard } from "./srs";

export const WEEK_WINDOW_DAYS = 7;
const MS_PER_DAY = 86_400_000;

export type WeakWord = {
  itemId: string;
  misses: number;
  hardestType: CardType;
  lastMissedAt: string;
  score: number;
};

type CardStatus = {
  misses: number;
  hards: number;
  score: number;
  uncleared: boolean;
  lastMissedAt: string;
  cardType: CardType;
};

/**
 * Identify words missed in FSRS over the past 7 days that haven't yet been answered cleanly
 * (Good/Easy) in Practice since their last stumble.
 */
export function weeklyWeakWords(
  state: Pick<ProgressState, "reviews" | "seen">,
  now = new Date(),
  max = 4,
): WeakWord[] {
  const nowMs = now.getTime();
  const cutoffMs = nowMs - WEEK_WINDOW_DAYS * MS_PER_DAY;
  const seenIds = new Set(state.seen.map((row) => row.id));

  const recent = state.reviews
    .filter((row) => {
      if (!seenIds.has(row.itemId) || !getLearnable(row.itemId)) return false;
      const ms = new Date(row.at).getTime();
      return Number.isFinite(ms) && ms >= cutoffMs && ms <= nowMs;
    })
    .sort((a, b) => a.at.localeCompare(b.at));

  const byCard = new Map<string, CardStatus>();
  for (const row of recent) {
    const key = `${row.itemId}:${row.cardType}`;
    let status = byCard.get(key);
    if (!status) {
      status = { misses: 0, hards: 0, score: 0, uncleared: false, lastMissedAt: "", cardType: row.cardType };
      byCard.set(key, status);
    }
    if (row.rating === Rating.Again) {
      status.misses += 1;
      status.score += 2;
      status.uncleared = true;
      status.lastMissedAt = row.at;
    } else if (row.rating === Rating.Hard) {
      status.hards += 1;
      status.score += 1;
      if (!status.lastMissedAt || row.at > status.lastMissedAt) status.lastMissedAt = row.at;
      if (status.hards >= 2) status.uncleared = true;
    } else if (row.source === "practice" && row.rating >= Rating.Good) {
      status.uncleared = false;
    }
  }

  const byItem = new Map<string, { misses: number; score: number; lastMissedAt: string; hardestType: CardType; topCardScore: number; hasUncleared: boolean }>();
  for (const [key, status] of byCard) {
    if (!status.uncleared) continue;
    const itemId = key.slice(0, key.indexOf(":"));
    const itemMisses = status.misses + (status.hards >= 2 ? 1 : 0);
    if (itemMisses === 0) continue;
    const prev = byItem.get(itemId);
    if (!prev) {
      byItem.set(itemId, {
        misses: itemMisses,
        score: status.score,
        lastMissedAt: status.lastMissedAt,
        hardestType: status.cardType,
        topCardScore: status.score,
        hasUncleared: true,
      });
    } else {
      prev.misses += itemMisses;
      prev.score += status.score;
      if (status.lastMissedAt > prev.lastMissedAt) prev.lastMissedAt = status.lastMissedAt;
      if (status.score > prev.topCardScore) {
        prev.topCardScore = status.score;
        prev.hardestType = status.cardType;
      }
    }
  }

  return [...byItem.entries()]
    .map(([itemId, row]) => ({
      itemId,
      misses: row.misses,
      hardestType: row.hardestType,
      lastMissedAt: row.lastMissedAt,
      score: row.score,
    }))
    .sort((a, b) => b.score - a.score || b.lastMissedAt.localeCompare(a.lastMissedAt))
    .slice(0, max);
}

/**
 * Build a 60-second rescue deck (up to `limit` cards) from the past week's weak words,
 * starting with each word's hardest card type.
 */
export function weakPracticeQueue(
  state: Pick<ProgressState, "cards" | "reviews" | "seen">,
  now = new Date(),
  options: QueueOptions = {},
  limit = 6,
): SavedCard[] {
  const weak = weeklyWeakWords(state, now, Math.max(4, limit));
  if (weak.length === 0) return [];

  const picked: SavedCard[] = [];
  const used = new Set<string>();
  const pools = weak.map((entry) => {
    const all = wordSession(state.cards, entry.itemId, options, now);
    const hardestFirst = [...all].sort((a, b) => (a.cardType === entry.hardestType ? -1 : b.cardType === entry.hardestType ? 1 : 0));
    return hardestFirst;
  });

  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const pool of pools) {
      if (picked.length >= limit) break;
      const next = pool.find((card) => !used.has(`${card.itemId}:${card.cardType}`));
      if (!next) continue;
      used.add(`${next.itemId}:${next.cardType}`);
      picked.push(next);
      added = true;
    }
  }
  return picked;
}
