import situationsJson from "@/content/situations.json";
import { shuffle } from "./shuffle";
import { allUnits, getUnit } from "./content";
import type { Localized, Token } from "./types";

export type SituationLine = { zh: string; pinyin: string; es: string; en: string; tokens: Token[] };
export type SituationOption = SituationLine & { why: Localized };
export type SituationTurn = { line: SituationLine; answer: string; options: SituationOption[] };
export type Situation = { id: string; emoji: string; level: string; unitIds: string[]; title: Localized; setting: Localized; turns: SituationTurn[] };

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

export function situationAvailable(situation: Situation, passed: Readonly<Record<string, unknown>>): boolean {
  return situation.unitIds.some((id) => {
    const unit = getUnit(id);
    if (!unit?.lessons.length) return false;
    for (const earlier of allUnits()) {
      if (earlier.trackId !== unit.trackId) continue;
      if (earlier.lessons.some((lesson) => !passed[lesson.id])) return false;
      if (earlier.id === unit.id) return true;
    }
    return false;
  });
}
