import drills from "@/content/pinyin-drills.json";
import { getLearnable } from "./content";
import { shuffle } from "./shuffle";
import type { Localized } from "./types";

export type TrainerSection = "tones" | "pairs" | "initials" | "finals" | "sandhi" | "dictation";
export const SECTIONS: TrainerSection[] = ["tones", "pairs", "initials", "finals", "sandhi", "dictation"];
export const ROUND = 10;

/** "listen": hear `speak`, pick an option. "choose": read the prompt, pick an option. "type": hear `speak`, type the pinyin. */
export type TrainerQuestion =
  | { kind: "listen"; speak: string; pronunciation?: string; options: string[]; answer: string; reveal: string }
  | { kind: "choose"; prompt: string; target: string; options: string[]; answer: string; why: Localized }
  | { kind: "type"; speak: string; pronunciation: string; itemId: string; answer: string; reveal: string };

type Set = { chars: string[]; pinyin: string[]; label?: string };
type Sandhi = { phrase: string; target: string; options: string[]; answer: string; es: string; en: string };
const data = drills as unknown as { intros: Record<TrainerSection, Localized>; toneSets: Set[]; initialSets: Set[]; finalSets: Set[]; sandhi: Sandhi[] };

export function sectionIntro(section: TrainerSection): Localized {
  return data.intros[section];
}

const TONE_LABEL = ["", "1", "2", "3", "4", "5"];

/** Tone of a marked or numbered syllable: 1–4, 5 for neutral. */
export function toneOf(syllable: string): number {
  const digit = syllable.match(/[1-5]/);
  if (digit) return Number(digit[0]);
  const marks = ["āēīōūǖ", "áéíóúǘ", "ǎěǐǒǔǚ", "àèìòùǜ"];
  for (let i = 0; i < marks.length; i += 1) if ([...syllable].some((char) => marks[i]!.includes(char))) return i + 1;
  return 5;
}

function fromSets(sets: Set[], seed: string, byTone: boolean): TrainerQuestion[] {
  const out: TrainerQuestion[] = [];
  for (let i = 0; out.length < ROUND; i += 1) {
    const set = sets[i % sets.length]!;
    const pick = shuffle(set.chars.map((_, index) => index), `${seed}:${i}`)[0]!;
    const answer = byTone ? TONE_LABEL[toneOf(set.pinyin[pick]!)]! : set.pinyin[pick]!;
    const options = byTone ? ["1", "2", "3", "4"] : shuffle([...set.pinyin], `${seed}:${i}:opts`);
    out.push({ kind: "listen", speak: set.chars[pick]!, pronunciation: set.pinyin[pick], options, answer, reveal: `${set.chars[pick]} · ${set.pinyin[pick]}` });
  }
  return shuffle(out, `${seed}:order`);
}

/** Two-syllable known words, asked as tone pairs like "3–3". */
function pairQuestions(wordIds: string[], seed: string): TrainerQuestion[] {
  const words = wordIds
    .map((id) => getLearnable(id))
    .filter((row): row is NonNullable<typeof row> => !!row && [...row.hanzi].length === 2 && /^[a-z]+[1-5][a-z]+[1-5]$/.test(row.pinyinNumbered));
  const label = (numbered: string) => (numbered.match(/[1-5]/g) ?? []).join("–");
  const all = [...new Set(words.map((row) => label(row.pinyinNumbered)))];
  return shuffle(words, `${seed}:pairs`)
    .slice(0, ROUND)
    .map((row) => {
      const answer = label(row.pinyinNumbered);
      const others = shuffle(all.filter((pair) => pair !== answer), `${seed}:${row.id}`).slice(0, 3);
      return { kind: "listen" as const, speak: row.hanzi, options: shuffle([answer, ...others], `${seed}:${row.id}:o`), answer, reveal: `${row.hanzi} · ${row.pinyin}` };
    });
}

function sandhiQuestions(seed: string): TrainerQuestion[] {
  return shuffle(data.sandhi, `${seed}:sandhi`)
    .slice(0, ROUND)
    .map((row) => ({ kind: "choose" as const, prompt: row.phrase, target: row.target, options: row.options, answer: row.answer, why: { es: row.es, en: row.en } }));
}

function dictationQuestions(wordIds: string[], seed: string): TrainerQuestion[] {
  return shuffle(wordIds.filter((id) => getLearnable(id)), `${seed}:dict`)
    .slice(0, ROUND)
    .map((id) => {
      const row = getLearnable(id)!;
      // After answering, show the word itself and its marked pinyin, not just the characters.
      return { kind: "type" as const, speak: row.hanzi, pronunciation: row.pinyin, itemId: id, answer: row.pinyinNumbered || row.pinyin, reveal: `${row.hanzi} · ${row.pinyin}` };
    });
}

/**
 * One round for a section. Pairs and dictation use the learner's words
 * (or the first HSK words when they have few yet).
 */
export function buildRound(section: TrainerSection, wordIds: string[], seed: string): TrainerQuestion[] {
  if (section === "tones") return fromSets(data.toneSets, `${seed}:t`, true);
  if (section === "initials") return fromSets(data.initialSets, `${seed}:i`, false);
  if (section === "finals") return fromSets(data.finalSets, `${seed}:f`, false);
  if (section === "sandhi") return sandhiQuestions(seed);
  if (section === "pairs") return pairQuestions(wordIds, seed);
  return dictationQuestions(wordIds, seed);
}

/** Sections that only work with audio. */
export function needsAudio(section: TrainerSection): boolean {
  return section !== "sandhi";
}
