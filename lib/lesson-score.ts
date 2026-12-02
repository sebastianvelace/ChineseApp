import { isGraded, type ExerciseItem } from "./types";

/** Word ids in a sentence, once each, in token order. */
export function sentenceWordIds(tokens: readonly { wordId?: string; supportId?: string }[]): string[] {
  const ids: string[] = [];
  for (const token of tokens) {
    const id = token.wordId ?? token.supportId;
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/**
 * Same characters in order. Two identical tiles can swap without failing.
 * Keys at or past tokens.length are distractor tiles from `extras`.
 */
export function buildMatches(placed: readonly string[], tokens: readonly { text: string }[], extras: readonly string[] = [], accepted: readonly string[] = []): boolean {
  const textOf = (key: string) => {
    const index = Number(key);
    return index < tokens.length ? tokens[index]?.text ?? "" : extras[index - tokens.length] ?? "";
  };
  const placedText = placed.map(textOf).join("");
  if (placedText === tokens.map((token) => token.text).join("")) return true;
  // Another word order can be just as right (我今天很高兴 / 今天我很高兴).
  return accepted.some((answer) => withoutPunctuation(answer) === withoutPunctuation(placedText));
}

function withoutPunctuation(text: string): string {
  return text.replace(/[\p{P}\s]/gu, "");
}

/**
 * Strokes and tone listening are practice, not a test: they depend on a device and on a first
 * attempt at a new skill, so they are reported apart and never count toward passing.
 */
export function isScored(item: { type: string }): boolean {
  return (
    item.type !== "stroke" &&
    item.type !== "tone" &&
    item.type !== "write-sentence" &&
    item.type !== "describe-image" &&
    isGraded(item as ExerciseItem)
  );
}

export type FirstTry = { item: ExerciseItem; result: boolean | "assisted" | "skipped" };

/** Pass score over the scored first tries, plus the strokes and tones reported separately. */
export function lessonScore(firstTries: readonly FirstTry[]) {
  const scored = firstTries.filter((row) => isScored(row.item));
  const practice = firstTries.filter(
    (row) =>
      (row.item.type === "stroke" ||
        row.item.type === "tone" ||
        row.item.type === "write-sentence" ||
        row.item.type === "describe-image") &&
      isGraded(row.item),
  );
  const correct = scored.filter((row) => row.result === true).length;
  return {
    correct,
    graded: scored.length,
    ratio: scored.length === 0 ? 1 : correct / scored.length,
    practice: { done: practice.filter((row) => row.result === true).length, total: practice.length },
  };
}

/** Minimum first-try ratio required to pass a lesson while keeping beginner momentum high. */
export const LESSON_PASS_RATIO = 0.7;

/** First-try correct answers over planned graded items. Recycles are not included. */
export function lessonPassed(correct: number, graded: number): boolean {
  if (graded <= 0) return true;
  return correct / graded >= LESSON_PASS_RATIO;
}
