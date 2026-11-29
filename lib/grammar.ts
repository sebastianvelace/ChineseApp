import grammarJson from "@/content/grammar.json";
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
