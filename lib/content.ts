import characterNotesJson from "@/content/character-notes.json";
import charactersJson from "@/content/characters.json";
import curriculumJson from "@/content/curriculum.json";
import namesJson from "@/content/names.json";
import radicalsJson from "@/content/radicals.json";
import sentencesJson from "@/content/hsk1-sentences.json";
import wordsJson from "@/content/hsk1-words.json";
import type { Learnable, Lesson, Localized, Review, Sentence, Support, Talk, Track, Unit, Word } from "./types";

export type Radical = {
  id: string;
  hanzi: string;
  variant: string;
  pinyin: string;
  gloss: Localized;
  hint: Localized;
};

const tracks = (curriculumJson as { tracks: Track[] }).tracks;
const words = (wordsJson as { words: Word[] }).words;
const support = (wordsJson as { support: Support[] }).support;
const sentences = (sentencesJson as { sentences: Sentence[] }).sentences;
const dialogues = (sentencesJson as { dialogues: { id: string; unitId: string; lines: Sentence[] }[] }).dialogues;

const radicals = (radicalsJson as { radicals: Radical[] }).radicals;
const characters = (charactersJson as { characters: { hanzi: string; radicalId: string | null }[] }).characters;
const radicalById = new Map(radicals.map((r) => [r.id, r]));
const radicalIdByChar = new Map(characters.filter((c) => c.radicalId).map((c) => [c.hanzi, c.radicalId as string]));

const wordById = new Map(words.map((w) => [w.id, w]));
const supportById = new Map(support.map((s) => [s.id, s]));
const sentenceById = new Map(sentences.map((s) => [s.id, s]));
for (const dialogue of dialogues) {
  for (const line of dialogue.lines) sentenceById.set(line.id, line);
}
const units: Unit[] = tracks.flatMap((t) => t.levels.flatMap((l) => l.units));
const unitById = new Map(units.map((u) => [u.id, u]));

export function allTracks(): Track[] {
  return tracks;
}

export function trackById(id: string): Track | undefined {
  return tracks.find((t) => t.id === id);
}

export function allUnits(): Unit[] {
  return units;
}

export function getUnit(id: string): Unit | undefined {
  return unitById.get(id);
}

export function getSentence(id: string): Sentence | undefined {
  return sentenceById.get(id);
}

export function getDialogue(id: string) {
  return dialogues.find((d) => d.id === id);
}

export function keepsCards(id: string): boolean {
  if (wordById.has(id)) return true;
  return supportById.get(id)?.srs === true;
}

export function getLearnable(id: string): Learnable | undefined {
  const word = wordById.get(id);
  if (word) {
    return {
      id: word.id,
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      pinyinNumbered: (word as Word & { pinyinNumbered?: string }).pinyinNumbered ?? "",
      gloss: word.senses[0]?.gloss ?? { en: word.hanzi, es: word.hanzi },
      senses: word.senses,
      teachSentenceId: word.teachSentenceId,
    };
  }
  const extra = supportById.get(id);
  if (!extra) return undefined;
  return {
    id: extra.id,
    hanzi: extra.hanzi,
    pinyin: extra.pinyin,
    pinyinNumbered: (extra as Support & { pinyinNumbered?: string }).pinyinNumbered ?? "",
    gloss: extra.gloss,
    senses: [],
    teachSentenceId: null,
  };
}

const learnableIdByHanzi = new Map<string, string>([...support.map((s) => [s.hanzi, s.id] as const), ...words.map((w) => [w.hanzi, w.id] as const)]);

/** The word (or support item) written this way, if the course has one. */
export function learnableByHanzi(hanzi: string): Learnable | undefined {
  const id = learnableIdByHanzi.get(hanzi);
  return id ? getLearnable(id) : undefined;
}

const names = new Set((namesJson as { names: string[] }).names);

/** Proper names (李明, 王兰…): glossed where they appear, never vocabulary to learn first. */
export function isName(hanzi: string): boolean {
  return names.has(hanzi);
}

export function allLearnableIds(): string[] {
  return [...words.map((w) => w.id), ...support.filter((s) => s.srs).map((s) => s.id)];
}

export function findLesson(id: string): { unit: Unit; lesson: Lesson } | undefined {
  for (const unit of units) {
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return { unit, lesson };
  }
  return undefined;
}

export function findReview(id: string): { unit: Unit; review: Review } | undefined {
  for (const unit of units) {
    if (unit.review.id === id) return { unit, review: unit.review };
  }
  return undefined;
}

export function findTalk(id: string): { unit: Unit; talk: Talk } | undefined {
  for (const unit of units) {
    if (unit.teacherTalk.id === id) return { unit, talk: unit.teacherTalk };
  }
  return undefined;
}

export function contentTokens(sentence: Sentence) {
  return sentence.tokens.filter((t) => t.kind !== "punct");
}

export type CharacterNote = { parts: string; note: Localized; radicalMeaningful: boolean };
const characterNotes = (characterNotesJson as { characters: Record<string, CharacterNote> }).characters;

/** How a character is built and why, when we have a reliable note for it. */
export function characterNote(char: string): CharacterNote | undefined {
  return characterNotes[char];
}

/** False when the dictionary radical does not hint at the meaning (是 under 日), so quizzes skip it. */
export function radicalIsMeaningful(char: string): boolean {
  return characterNotes[char]?.radicalMeaningful !== false;
}

export function radicalFor(char: string): Radical | undefined {
  const id = radicalIdByChar.get(char);
  return id ? radicalById.get(id) : undefined;
}

export function allRadicals(): Radical[] {
  return radicals;
}

export function firstTone(id: string): number | null {
  const word = wordById.get(id) as (Word & { syllables?: { tone: number }[] }) | undefined;
  const extra = supportById.get(id) as (Support & { syllables?: { tone: number }[] }) | undefined;
  const tone = word?.syllables?.[0]?.tone ?? extra?.syllables?.[0]?.tone;
  return typeof tone === "number" ? tone : null;
}

export function exampleSentence(item: Learnable): Sentence | undefined {
  if (item.teachSentenceId) {
    const taught = sentenceById.get(item.teachSentenceId);
    if (taught) return taught;
  }
  const matches = sentences.filter((sentence) => sentence.tokens.some((token) => token.wordId === item.id || token.supportId === item.id));
  const lessonId = supportById.get(item.id)?.canonicalLessonId;
  if (lessonId) {
    const own = matches.find((sentence) => sentence.id.startsWith(`${lessonId}-`) || sentence.id === lessonId);
    if (own) return own;
  }
  return matches[0];
}
