import readingsJson from "@/content/readings.json";
import { allUnits } from "./content";
import type { Localized } from "./types";

export type ReadingToken = { kind: "word" | "support" | "punct"; text: string; pinyin?: string; wordId?: string; supportId?: string };
export type ReadingSentence = { id: string; hanzi: string; tokens: ReadingToken[]; translation: Localized };
export type ReadingTopic = "daily" | "food" | "travel" | "culture";
export type Reading = {
  id: string;
  level: "hsk1";
  topic: ReadingTopic;
  unitIds: string[];
  emoji: string;
  title: Localized & { zh: string };
  summary: Localized;
  sentences: ReadingSentence[];
};

const data = readingsJson as { readings: Reading[]; traditional: Record<string, string> };
const byId = new Map(data.readings.map((reading) => [reading.id, reading]));

export const TOPICS: ReadingTopic[] = ["daily", "food", "travel", "culture"];

export function allReadings(): Reading[] {
  return data.readings;
}

export function getReading(id: string): Reading | undefined {
  return byId.get(id);
}

/** Readings placed at the end of a unit. */
export function readingsForUnit(unitId: string): Reading[] {
  return data.readings.filter((reading) => reading.unitIds.includes(unitId));
}

export function toTraditional(text: string): string {
  return [...text].map((char) => data.traditional[char] ?? char).join("");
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
  const units = allUnits();
  const unit = units.find((row) => row.id === unitId);
  const ids = new Set<string>();
  if (!unit) return ids;
  for (const row of units) {
    if (row.trackId !== unit.trackId) continue;
    for (const lesson of row.lessons) for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) ids.add(id);
    if (row.id === unitId) break;
  }
  return ids;
}

/** People's names are glossed on tap and don't count as vocabulary to know. */
const NAMES = new Set(["sup-li3ming2", "sup-wang2lan2", "sup-li3", "sup-wang2"]);

/** Share of word tokens a learner knows; graded reading aims for about 98%. */
export function knownRatio(reading: Reading, known: ReadonlySet<string>): number {
  const words = reading.sentences.flatMap((sentence) => sentence.tokens).filter((token) => token.kind !== "punct" && !NAMES.has(tokenId(token) ?? ""));
  if (words.length === 0) return 1;
  return words.filter((token) => known.has(tokenId(token) ?? "")).length / words.length;
}
