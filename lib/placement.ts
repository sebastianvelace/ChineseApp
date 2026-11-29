import { unitTargets } from "./assemble";
import { getLearnable } from "./content";
import { shuffle } from "./shuffle";
import type { Unit } from "./types";

/** Questions asked per unit, and how many must be right to count the unit as known. */
export const PER_UNIT = 4;
export const KNOWN_AT = 3;

export type PlacementQuestion = { unitId: string; itemId: string; options: string[] };

/** Four "what does it mean?" questions from one unit, with wrong options from the same and earlier units. */
export function placementQuestions(unit: Unit, earlier: readonly Unit[]): PlacementQuestion[] {
  const targets = unitTargets(unit).filter((id) => getLearnable(id));
  const pool = [...targets, ...earlier.flatMap((row) => unitTargets(row))].filter((id) => getLearnable(id));
  return shuffle(targets, `${unit.id}:place`)
    .slice(0, PER_UNIT)
    .map((itemId) => {
      const wrong = shuffle(pool.filter((id) => id !== itemId && getLearnable(id)?.gloss.en !== getLearnable(itemId)?.gloss.en), `${itemId}:place`).slice(0, 3);
      return { unitId: unit.id, itemId, options: shuffle([itemId, ...wrong], `${itemId}:place:order`) };
    });
}

export function unitKnown(correct: number): boolean {
  return correct >= KNOWN_AT;
}

/** Units count as known in order; the first unit you do not know is where you start. */
export function knownPrefix(units: readonly Unit[], correctByUnit: Readonly<Record<string, number>>): Unit[] {
  const known: Unit[] = [];
  for (const unit of units) {
    if (!unitKnown(correctByUnit[unit.id] ?? 0)) break;
    known.push(unit);
  }
  return known;
}
