import pointsJson from "@/content/grammar/points.json";
import grammarJson from "@/content/grammar/hubs.json";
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
