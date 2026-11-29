import situationsJson from "@/content/situations.json";
import { shuffle } from "./shuffle";
import type { Localized } from "./types";

export type SituationLine = { zh: string; pinyin: string; es: string; en: string };
export type SituationOption = { zh: string; es: string; en: string; why: Localized };
export type SituationTurn = { line: SituationLine; answer: string; options: SituationOption[] };
export type Situation = { id: string; emoji: string; level: string; title: Localized; setting: Localized; turns: SituationTurn[] };

const situations = (situationsJson as { situations: Situation[] }).situations;

export function allSituations(): Situation[] {
  return situations;
}

export function getSituation(id: string): Situation | undefined {
  return situations.find((row) => row.id === id);
}

/** Turns stay in order (it's a conversation); reply options are shuffled. */
export function situationTurns(situation: Situation, seed: string): SituationTurn[] {
  return situation.turns.map((turn, index) => ({ ...turn, options: shuffle(turn.options, `${situation.id}:${index}:${seed}`) }));
}
