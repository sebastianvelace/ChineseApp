import pointsJson from "@/content/grammar/points.json";
import grammarJson from "@/content/grammar/hubs.json";
import videosJson from "@/content/grammar/videos.json";
import { shuffle } from "./shuffle";
import type { Localized } from "./types";

export type GrammarExample = { zh: string; pinyin: string; es: string; en: string };
export type GrammarExercise = { prompt: string; translation: Localized; answer: string; options: { value: string; why: Localized }[] };
export type GrammarHub = {
  id: string;
  level: string;
  title: Localized;
  summary: Localized;
  body: Localized;
  patterns: string[];
  examples: GrammarExample[];
  exercises: GrammarExercise[];
};

const hubs = (grammarJson as { hubs: GrammarHub[] }).hubs;

export function allGrammarHubs(): GrammarHub[] {
  return hubs;
}

export function getGrammarHub(id: string): GrammarHub | undefined {
  return hubs.find((hub) => hub.id === id);
}

/** The hub's exercises with options in a stable shuffled order. */
export function grammarRound(hub: GrammarHub, seed: string): GrammarExercise[] {
  return shuffle(hub.exercises, `${hub.id}:${seed}`).map((exercise) => ({ ...exercise, options: shuffle(exercise.options, `${hub.id}:${exercise.prompt}:${seed}`) }));
}

export type PointExercise = { type: "cloze"; sentenceId: string; blankAt: number; options: string[] }
  | { type: "order"; sentenceId: string }
  | { type: "choose"; sentenceId: string; wrongOrders: number[][] };

export type GrammarPoint = {
  id: string;
  level: number;
  section: string;
  officialText: string;
  title?: Localized;
  explanation?: Localized;
  patterns?: string[];
  examples?: string[];
  commonErrors?: Localized[];
  contrastWith?: string[];
  aspectPairs?: { completed: string; change: string }[];
  exercises?: PointExercise[];
  taughtIn?: Record<string, string>;
};

export function allGrammarPoints(): readonly GrammarPoint[] {
  return pointsJson.points as GrammarPoint[];
}

export function getGrammarPoint(id: string): GrammarPoint | undefined {
  return allGrammarPoints().find((point) => point.id === id);
}

export type GrammarLevel = 1 | 2 | 3;
export const GRAMMAR_LEVELS: readonly GrammarLevel[] = [1, 2, 3];

/** Categories of the official HSK grammar syllabus, in syllabus order. */
export type GrammarCategory = "morphemes" | "wordClasses" | "phrases" | "fixedFormats" | "components" | "sentenceTypes" | "aspect" | "special";

// The syllabus numbers its chapters per level, and HSK 1 has no fixed-format chapter, so the same
// number means different things across levels (4 is components in HSK 1 and fixed formats in HSK 2).
const CHAPTERS: Record<GrammarLevel, GrammarCategory[]> = {
  1: ["morphemes", "wordClasses", "phrases", "components", "sentenceTypes", "aspect", "special"],
  2: ["morphemes", "wordClasses", "phrases", "fixedFormats", "components", "sentenceTypes", "aspect", "special"],
  3: ["morphemes", "wordClasses", "phrases", "fixedFormats", "components", "sentenceTypes", "special"],
};

export function grammarCategory(point: Pick<GrammarPoint, "level" | "section">): GrammarCategory | undefined {
  const chapters = CHAPTERS[point.level as GrammarLevel];
  const chapter = Number.parseInt(point.section.split(".")[0] ?? "", 10);
  return chapters?.[chapter - 1];
}

/** A level's syllabus points grouped by category, in syllabus order. */
export function pointsByCategory(level: GrammarLevel): { category: GrammarCategory; points: GrammarPoint[] }[] {
  const points = allGrammarPoints().filter((point) => point.level === level && point.title);
  return CHAPTERS[level]
    .map((category) => ({ category, points: points.filter((point) => grammarCategory(point) === category) }))
    .filter((group) => group.points.length > 0);
}

/** Practice topics (short drills) for a level. */
export function hubsForLevel(level: GrammarLevel): GrammarHub[] {
  return hubs.filter((hub) => hub.level === `HSK ${level}`);
}

/** Read ?level= from the URL, falling back to HSK 1. */
export function parseGrammarLevel(raw: string | null | undefined): GrammarLevel {
  const value = Number(raw);
  return GRAMMAR_LEVELS.includes(value as GrammarLevel) ? (value as GrammarLevel) : 1;
}

/** A curated outside explanation for a hard point. It opens on YouTube, so it needs a connection. */
export type GrammarVideo = { point: string; youtube: string; lang: "es" | "en"; title: string; channel: string };

const VIDEOS = videosJson.videos as GrammarVideo[];

export function allGrammarVideos(): readonly GrammarVideo[] {
  return VIDEOS;
}

export function videoFor(pointId: string): GrammarVideo | undefined {
  return VIDEOS.find((video) => video.point === pointId);
}

export function videoUrl(video: GrammarVideo): string {
  return `https://www.youtube.com/watch?v=${video.youtube}`;
}
