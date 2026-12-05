import { isGraded, type ExerciseItem } from "./types";

/** One turn in a lesson. `key` is unique per turn, so each turn mounts fresh UI state. */
export type Play = { item: ExerciseItem; recycle: boolean; key: string };

/** How a turn ended. Assisted and skipped turns are neither right nor wrong: they never come back. */
export type TurnResult = boolean | "assisted" | "skipped";

/** A missed item comes back this many turns later (spaced, not immediately). */
export const RETRY_GAP = 3;
/**
 * A missed item comes back once. More retries made the end of a failing lesson a loop of the
 * same exercise, with no new explanation; the word goes on to Practice instead.
 */
export const MAX_RETRIES = 1;

/** Stable identity of an exercise, shared by its first try and its retries. */
export function itemKey(item: ExerciseItem): string {
  switch (item.type) {
    case "teach":
    case "meaning":
    case "pinyin":
    case "tone":
    case "radical":
    case "component":
      return `${item.type}:${item.itemId}`;
    case "stroke":
      return `stroke:${item.itemId}:${item.char}`;
    case "write-sentence":
      return `write-sentence:${item.sentenceId}:${item.blankAt}:${item.charIndex}`;
    case "describe-image":
      return `describe-image:${item.itemId}:${item.sentenceId}`;
    case "teach-set":
    case "match":
      return `${item.type}:${item.itemIds.join(",")}`;
    case "build":
    case "blank":
    case "choose-sentence":
    case "line":
      return `${item.type}:${item.sentenceId}`;
  }
}

export function initialPlays(items: readonly ExerciseItem[], recycle = false): Play[] {
  return items.map((item, index) => ({ item, recycle, key: `${recycle ? "r" : "p"}${index}:${itemKey(item)}` }));
}

/**
 * Queue after answering the play at `index`. A miss puts the same exercise back
 * RETRY_GAP turns later (or at the end), until it is answered right once or
 * has been retried MAX_RETRIES times.
 */
export function afterAnswer(queue: readonly Play[], index: number, result: TurnResult): Play[] {
  const play = queue[index];
  if (!play || result !== false || !isGraded(play.item)) return [...queue];
  const key = itemKey(play.item);
  const retries = queue.filter((row) => row.recycle && itemKey(row.item) === key).length;
  if (retries >= MAX_RETRIES) return [...queue];
  const at = Math.min(index + 1 + RETRY_GAP, queue.length);
  const next = [...queue];
  next.splice(at, 0, { item: play.item, recycle: true, key: `r${retries + 1}@${index}:${key}` });
  return next;
}

/**
 * Progress through the lesson. `mastered` counts graded exercises answered right
 * at least once; `missed` counts those missed at least once and `fixed` those
 * of them since answered right. `answers` maps play keys to right/wrong.
 */
export function lessonProgress(queue: readonly Play[], answers: ReadonlyMap<string, TurnResult>) {
  const planned = new Set<string>();
  const mastered = new Set<string>();
  const missed = new Set<string>();
  for (const play of queue) {
    if (!isGraded(play.item)) continue;
    const key = itemKey(play.item);
    planned.add(key);
    const answer = answers.get(play.key);
    // An assisted or skipped turn is done: the bar moves on, and it is not a miss to fix.
    if (answer !== undefined && answer !== false) mastered.add(key);
    if (answer === false) missed.add(key);
  }
  const fixed = [...missed].filter((key) => mastered.has(key)).length;
  return { planned: planned.size, mastered: mastered.size, missed: missed.size, fixed };
}
