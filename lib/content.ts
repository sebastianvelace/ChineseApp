import characterNotesJson from "@/content/character-notes.json";
import charactersJson from "@/content/lexicon/characters.json";
import namesJson from "@/content/lexicon/names.json";
import radicalsJson from "@/content/radicals.json";
import tracksJson from "@/content/tracks.json";
import wordsJson from "@/content/lexicon/words.json";
import { curricula } from "@/content/levels";
import { COURSE_LEVEL_IDS, courseTextVersion, loadedLevelText } from "./course-text";
import { numberedTone, sandhi } from "./sandhi";
import { canonicalContentId } from "./content-ids";
import type { Learnable, Lesson, LexiconItem, Localized, Review, Sentence, Talk, Track, Unit } from "./types";

export type Radical = {
  id: string;
  hanzi: string;
  variant: string;
  pinyin: string;
  gloss: Localized;
  hint: Localized;
};

const levelsById = new Map(curricula.map((curriculum) => [curriculum.id, curriculum as Track["levels"][number]]));
const trackMetadata = tracksJson.tracks as (Omit<Track, "levels"> & { levelIds: string[]; archivedLevelIds?: string[] })[];
function levelById(id: string): Track["levels"][number] {
  const level = levelsById.get(id);
  if (!level) throw new Error(`Missing curriculum for ${id}`);
  return level;
}
const tracks: Track[] = trackMetadata.map(({ levelIds, archivedLevelIds, ...track }) => {
  void archivedLevelIds;
  return { ...track, levels: levelIds.map(levelById) };
});
const archivedCourses = trackMetadata.map(({ archivedLevelIds }) => archivedLevelIds?.flatMap((id) => levelById(id).units) ?? []);
const archived = archivedCourses.flat();
const words = wordsJson.words as LexiconItem[];
type Dialogue = { id: string; unitId: string; lines: Sentence[] };
type TextIndex = { version: number; sentences: Sentence[]; dialogues: Dialogue[]; sentenceById: Map<string, Sentence> };
let textIndex: TextIndex = { version: -1, sentences: [], dialogues: [], sentenceById: new Map() };

/** Sentences and dialogues of the levels loaded so far (lib/course-text.ts), indexed once per arrival. */
function courseText(): TextIndex {
  const version = courseTextVersion();
  if (textIndex.version === version) return textIndex;
  const levels = loadedLevelText();
  const sentences = levels.flatMap((level) => level.sentences as Sentence[]);
  const readingSentences = levels.flatMap((level) => (level.readings as { sentences: Sentence[] }[]).flatMap((reading) => reading.sentences));
  const dialogues = levels.flatMap((level) => level.dialogues as Dialogue[]);
  const sentenceById = new Map([...sentences, ...readingSentences].map((sentence) => [sentence.id, sentence]));
  for (const dialogue of dialogues) {
    for (const line of dialogue.lines) sentenceById.set(line.id, line);
  }
  textIndex = { version, sentences, dialogues, sentenceById };
  return textIndex;
}

const radicals = (radicalsJson as { radicals: Radical[] }).radicals;
const radicalById = new Map(radicals.map((r) => [r.id, r]));
const radicalIdByChar = new Map(charactersJson.characters.map((row) => [row.hanzi, row.radicalId]));

const wordById = new Map(words.map((word) => [word.id, word]));
const units = tracks.flatMap((track) => track.levels.flatMap((level) => level.units));
const allPublishedUnits = [...units, ...archived];
const unitById = new Map(allPublishedUnits.map((unit) => [unit.id, unit]));
const coursesByUnit = new Map<string, Unit[]>();
for (const course of [...tracks.map((track) => track.levels.flatMap((level) => level.units)), ...archivedCourses]) {
  for (const unit of course) coursesByUnit.set(unit.id, course);
}

export function courseUnits(unitId: string): readonly Unit[] {
  return coursesByUnit.get(unitId) ?? [];
}

export function archivedUnits(): readonly Unit[] {
  return archived;
}

export function nextCourseUnit(unitId: string): Unit | undefined {
  return courseUnits(unitId).find((unit) => unit.requiresUnitId === unitId);
}

const taughtInById = new Map<string, Record<string, string>>();
for (const unit of allPublishedUnits) {
  for (const lesson of unit.lessons) {
    for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) {
      const taughtIn = taughtInById.get(id) ?? {};
      taughtIn[unit.trackId] ??= lesson.id;
      taughtInById.set(id, taughtIn);
    }
  }
}

export function teachingLocations(id: string): Readonly<Partial<Record<string, string>>> {
  return taughtInById.get(canonicalContentId(id)) ?? {};
}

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
  return courseText().sentenceById.get(id);
}

export function getDialogue(id: string) {
  return courseText().dialogues.find((d) => d.id === id);
}

/** Levels whose text a unit's screens need: its own and the earlier ones of its track. */
export function textLevelsForUnit(unitId: string): string[] {
  const unit = unitById.get(unitId);
  if (!unit) return [...COURSE_LEVEL_IDS];
  const course = courseUnits(unitId);
  const levelIds = [...new Set(course.slice(0, course.indexOf(unit) + 1).map(({ levelId }) => levelId))];
  return levelIds.length ? levelIds : [unit.levelId];
}

export function keepsCards(id: string): boolean {
  const word = wordById.get(canonicalContentId(id));
  return word?.kind === "hsk" || word?.srs === true;
}

export function getLearnable(id: string): Learnable | undefined {
  const word = wordById.get(canonicalContentId(id));
  if (!word) return undefined;
  return {
    id: word.id,
    hanzi: word.hanzi,
    pinyin: word.pinyin,
    pinyinNumbered: word.pinyinNumbered,
    pinyinSpoken: word.pinyinSpoken,
    gloss: word.gloss ?? word.senses?.[0]?.gloss ?? { en: word.hanzi, es: word.hanzi },
    senses: word.senses ?? [],
    teachSentenceId: word.teachSentenceId ?? null,
  };
}

const learnableIdByHanzi = new Map<string, string>();
for (const word of words) {
  // The first entry with this spelling is the one taught first. A later one (an HSK 2 sense of 多 or 那) must not replace it.
  if (!learnableIdByHanzi.has(word.hanzi)) learnableIdByHanzi.set(word.hanzi, word.id);
}

/** The word (or support item) written this way, if the course has one. */
export function learnableByHanzi(hanzi: string): Learnable | undefined {
  const id = learnableIdByHanzi.get(hanzi);
  return id ? getLearnable(id) : undefined;
}

export type CharacterCue = { char: string; pinyin: string; gloss: Localized; context?: string };

/** Prefer the lesson word's reading, and label compound meanings as context. */
export function characterCue(char: string, itemId?: string): CharacterCue | undefined {
  const source = itemId ? wordById.get(canonicalContentId(itemId)) : undefined;
  const syllable = source?.syllables.find(({ hanzi }) => hanzi === char);
  const exact = source?.hanzi === char ? getLearnable(source.id) : learnableByHanzi(char);
  if (exact && (!syllable || exact.pinyinNumbered === syllable.numbered)) {
    return { char, pinyin: exact.pinyin, gloss: exact.gloss };
  }
  const word = source && getLearnable(source.id);
  if (!word || !syllable) return undefined;
  return { char, pinyin: syllable.pinyin, gloss: word.gloss, context: word.hanzi };
}

const names = new Set((namesJson as { names: string[] }).names);

/** Proper names (李明, 王兰…): glossed where they appear, never vocabulary to learn first. */
export function isName(hanzi: string): boolean {
  return names.has(hanzi);
}

/**
 * The words a learner has seen: the one count every screen shows ("palabras vistas").
 * Old ids map to today's entry, each word counts once, and only words that get review cards count.
 */
export function wordsSeen(ids: Iterable<string>): string[] {
  const words = new Set<string>();
  for (const id of ids) {
    const canonical = canonicalContentId(id);
    if (keepsCards(canonical)) words.add(canonical);
  }
  return [...words];
}

export function allLearnableIds(): string[] {
  return words.filter(({ id }) => keepsCards(id)).map(({ id }) => id);
}

export function findLesson(id: string): { unit: Unit; lesson: Lesson } | undefined {
  for (const unit of allPublishedUnits) {
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return { unit, lesson };
  }
  return undefined;
}

export function findReview(id: string): { unit: Unit; review: Review } | undefined {
  for (const unit of allPublishedUnits) {
    if (unit.review.id === id) return { unit, review: unit.review };
  }
  return undefined;
}

export function findTalk(id: string): { unit: Unit; talk: Talk } | undefined {
  for (const unit of allPublishedUnits) {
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
  const word = wordById.get(canonicalContentId(id));
  return word ? numberedTone(sandhi(word.syllables)[0] ?? "") || null : null;
}

export function exampleSentence(item: Learnable): Sentence | undefined {
  if (item.teachSentenceId) {
    const taught = courseText().sentenceById.get(item.teachSentenceId);
    if (taught) return taught;
  }
  const matches = courseText().sentences.filter((sentence) => sentence.tokens.some((token) => token.wordId === item.id || token.supportId === item.id));
  const originatedAsSupport = wordById.get(item.id)?.legacyIds.some((id) => id.startsWith("sup-"));
  const oldLesson = originatedAsSupport
    ? archived.find((unit) => unit.trackId === "everyday" && unit.lessons.some((lesson) => lesson.supportTargetIds.includes(item.id)))?.lessons
      .find((lesson) => lesson.supportTargetIds.includes(item.id))
    : undefined;
  const lessonId = oldLesson?.id ?? (originatedAsSupport ? teachingLocations(item.id).everyday : undefined);
  if (lessonId) {
    const own = matches.find((sentence) => sentence.id.startsWith(`${lessonId}-`) || sentence.id === lessonId);
    if (own) return own;
  }
  return matches[0];
}

/** Text levels for a lesson, review or teacher talk id (all levels when the id is unknown). */
export function textLevelsFor(id: string): string[] {
  const unit = findLesson(id)?.unit ?? findReview(id)?.unit ?? findTalk(id)?.unit;
  return unit ? textLevelsForUnit(unit.id) : [...COURSE_LEVEL_IDS];
}
