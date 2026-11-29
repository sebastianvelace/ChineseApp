/**
 * Pinyin as training wheels: shown for words you are still learning, hidden
 * once FSRS says you hold a word for weeks, so reading moves to the characters.
 */

export type PinyinMode = "always" | "auto" | "never";

/** A word counts as mastered once any of its cards would be remembered for three weeks. */
export const MASTERED_STABILITY_DAYS = 21;

type CardLike = { itemId: string; stability: number };

export function isMastered(cards: readonly CardLike[], itemId: string): boolean {
  return cards.some((card) => card.itemId === itemId && card.stability >= MASTERED_STABILITY_DAYS);
}

export function showPinyinFor(mode: PinyinMode, cards: readonly CardLike[], itemId?: string): boolean {
  if (mode === "always") return true;
  if (mode === "never") return false;
  return !itemId || !isMastered(cards, itemId);
}

/** A sentence keeps its pinyin while any of its words is still new. */
export function showSentencePinyin(mode: PinyinMode, cards: readonly CardLike[], itemIds: readonly string[]): boolean {
  if (mode !== "auto") return mode === "always";
  return itemIds.length === 0 || itemIds.some((id) => !isMastered(cards, id));
}

export function normalizePinyinMode(mode: unknown, legacyShown: unknown): PinyinMode {
  if (mode === "always" || mode === "auto" || mode === "never") return mode;
  return legacyShown === false ? "never" : "auto";
}
