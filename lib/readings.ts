import characters from "@/content/lexicon/characters.json";
import { courseUnits, isName } from "./content";
import { courseTextVersion, loadedLevelText } from "./course-text";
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
  title: Localized & { zh: string };
  summary: Localized;
  sentences: ReadingSentence[];
};

const traditional = new Map(characters.characters.map((row) => [row.hanzi, "trad" in row ? row.trad : row.hanzi]));
let index: { version: number; readings: Reading[]; byId: Map<string, Reading> } = { version: -1, readings: [], byId: new Map() };

/** Readings of the levels loaded so far (lib/course-text.ts). The reader screens wait for them. */
function loaded() {
  const version = courseTextVersion();
  if (index.version !== version) {
    const readings = loadedLevelText().flatMap((level) => level.readings as Reading[]);
    index = { version, readings, byId: new Map(readings.map((reading) => [reading.id, reading])) };
  }
  return index;
}

export const TOPICS: ReadingTopic[] = ["daily", "food", "travel", "culture"];

export function readingHskLevel(level: string): 1 | 2 | 3 {
  if (level.startsWith("hsk2")) return 2;
  if (level.startsWith("hsk3")) return 3;
  return 1;
}

export function allReadings(): Reading[] {
  return loaded().readings;
}

export function getReading(id: string): Reading | undefined {
  return loaded().byId.get(id);
}

/** Readings placed at the end of a unit. */
export function readingsForUnit(unitId: string): Reading[] {
  return loaded().readings.filter((reading) => reading.unitIds.includes(unitId));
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
/** Titles that read as one with the name before them: 王老师, 李先生. */
const TITLES = new Set(["老师", "先生", "小姐", "女士", "同学", "医生", "大夫", "老板", "经理", "校长", "太太", "阿姨", "叔叔"]);

/**
 * Groups tokens into unbreakable runs so a line never starts with closing punctuation
 * or ends with an opening quote: each word carries the opening marks before it and the closing marks after it.
 * A name followed by a title (王 + 老师) stays on one line too.
 */
export function lineGroups<T extends { kind: string; text: string }>(tokens: readonly T[]): T[][] {
  const groups: T[][] = [];
  let pending: T[] = [];
  for (const token of tokens) {
    const last = groups.at(-1);
    if (token.kind !== "punct" && !pending.length && last && TITLES.has(token.text) && isName(last[last.length - 1].text)) {
      last.push(token);
    } else if (token.kind !== "punct") {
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
