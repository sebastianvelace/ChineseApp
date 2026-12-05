import { levels } from "@/content/levels";
import characters from "@/content/lexicon/characters.json";
import { courseUnits, isName } from "./content";
import type { Localized, MandarinText } from "./types";

export type ReadingToken = { kind: "word" | "support" | "punct"; text: string; pinyin?: string; wordId?: string; supportId?: string };
export type ReadingSentence = { id: string; hanzi: string; tokens: ReadingToken[]; translation: Localized };
export type ReadingTopic = "daily" | "food" | "travel" | "culture";
export type Reading = {
  id: string;
  level: string;
  glosses?: Record<string, Localized>;
  question?: { prompt: MandarinText; choices: MandarinText[]; answer: number };
  topic: ReadingTopic;
  unitIds: string[];
  emoji: string;
  title: Localized & { zh: string };
  summary: Localized;
  sentences: ReadingSentence[];
};

const readings = levels.flatMap((level) => level.readings as Reading[]);
const traditional = new Map(characters.characters.map((row) => [row.hanzi, "trad" in row ? row.trad : row.hanzi]));
const byId = new Map(readings.map((reading) => [reading.id, reading]));

export const TOPICS: ReadingTopic[] = ["daily", "food", "travel", "culture"];

export function readingHskLevel(level: string): 1 | 2 | 3 {
  if (level.startsWith("hsk2")) return 2;
  if (level.startsWith("hsk3")) return 3;
  return 1;
}

export function allReadings(): Reading[] {
  return readings;
}

export function getReading(id: string): Reading | undefined {
  return byId.get(id);
}

/** Readings placed at the end of a unit. */
export function readingsForUnit(unitId: string): Reading[] {
  return readings.filter((reading) => reading.unitIds.includes(unitId));
}

export function toTraditional(text: string): string {
  return [...text].map((char) => traditional.get(char) ?? char).join("");
}

export function tokenId(token: ReadingToken): string | undefined {
  return token.wordId ?? token.supportId;
}

/** Plain text of a sentence for speech. */
export function sentenceText(sentence: ReadingSentence): string {
  return sentence.tokens.map((token) => token.text).join("");
}

/** Word ids taught up to and including a unit, in its own track. */
export function knownThrough(unitId: string): Set<string> {
  const ids = new Set<string>();
  for (const row of courseUnits(unitId)) {
    for (const lesson of row.lessons) for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) ids.add(id);
    if (row.id === unitId) break;
  }
  return ids;
}

/** Share of word tokens a learner knows; graded reading aims for about 98%. */
export function knownRatio(reading: Reading, known: ReadonlySet<string>): number {
  const words = reading.sentences.flatMap((sentence) => sentence.tokens).filter((token) => token.kind !== "punct" && !isName(token.text));
  if (words.length === 0) return 1;
  return words.filter((token) => known.has(tokenId(token) ?? "")).length / words.length;
}

const OPENING = /^[“‘「『（《【(]+$/;

/**
 * Groups tokens into unbreakable runs so a line never starts with closing punctuation
 * or ends with an opening quote: each word carries the opening marks before it and the closing marks after it.
 */
export function lineGroups<T extends { kind: string; text: string }>(tokens: readonly T[]): T[][] {
  const groups: T[][] = [];
  let pending: T[] = [];
  for (const token of tokens) {
    if (token.kind !== "punct") {
      groups.push([...pending, token]);
      pending = [];
    } else if (OPENING.test(token.text)) {
      pending.push(token);
    } else if (pending.length || groups.length === 0) {
      pending.push(token);
    } else {
      groups[groups.length - 1].push(token);
    }
  }
  if (pending.length) groups.push(pending);
  return groups;
}
