import { unitTargets } from "./assemble";
import { getLearnable, trackById } from "./content";
import { shuffle } from "./shuffle";
import type { Unit } from "./types";

/** Questions asked per unit, and how many must be right to count the unit as known. */
export const PER_UNIT = 4;
export const KNOWN_AT = 3;
/** Quick HSK 1 proficiency gate before placing directly into HSK 2. */
export const LEVEL_GATE_COUNT = 8;
export const LEVEL_GATE_PASS = 6;

export type PlacementQuestion = { unitId: string; itemId: string; options: string[] };

/** Units offered by placement for a track, optionally restricted by minimum HSK level. */
export function placementUnits(trackId: string, minHskLevel = 1): Unit[] {
  const levels = trackById(trackId)?.levels ?? [];
  return levels
    .filter((level) => (level.hskLevel ?? 1) >= minHskLevel)
    .flatMap((level) => level.units);
}

/**
 * Four "what does it mean?" questions from one unit, with wrong options from the same and earlier units.
 * `attempt` seeds the draw: a new attempt asks other words in another order, so the test can't be memorised.
 */
export function placementQuestions(unit: Unit, earlier: readonly Unit[], attempt = ""): PlacementQuestion[] {
  const targets = unitTargets(unit).filter((id) => getLearnable(id));
  const pool = [...targets, ...earlier.flatMap((row) => unitTargets(row))].filter((id) => getLearnable(id));
  return shuffle(targets, `${unit.id}:place${attempt}`)
    .slice(0, PER_UNIT)
    .map((itemId) => {
      const wrong = shuffle(pool.filter((id) => id !== itemId && getLearnable(id)?.gloss.en !== getLearnable(itemId)?.gloss.en), `${itemId}:place${attempt}`).slice(0, 3);
      return { unitId: unit.id, itemId, options: shuffle([itemId, ...wrong], `${itemId}:place:order${attempt}`) };
    });
}

/** Sample questions spread evenly across prior-level units to verify readiness for the next HSK level. */
export function levelGateQuestions(gateUnits: readonly Unit[], count = LEVEL_GATE_COUNT, attempt = ""): PlacementQuestion[] {
  if (gateUnits.length === 0) return [];
  const step = Math.max(1, Math.floor(gateUnits.length / count));
  const pickedIndices: number[] = [];
  for (let i = gateUnits.length - 1; i >= 0 && pickedIndices.length < count; i -= step) {
    pickedIndices.push(i);
  }
  pickedIndices.reverse();
  let extraIdx = 0;
  while (pickedIndices.length < count && extraIdx < gateUnits.length) {
    if (!pickedIndices.includes(extraIdx)) pickedIndices.push(extraIdx);
    extraIdx += 1;
  }
  return pickedIndices.slice(0, count).flatMap((index) => {
    const unit = gateUnits[index]!;
    const q = placementQuestions(unit, gateUnits.slice(0, index), attempt)[0];
    return q ? [q] : [];
  });
}

export function levelGatePassed(correct: number): boolean {
  return correct >= LEVEL_GATE_PASS;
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

/**
 * A meaning as an answer option: notes in brackets ("们 (plural suffix for people)") give away
 * which option is the grammar word, so options show the meaning alone.
 */
export function optionGloss(gloss: string): string {
  return gloss.replace(/\s*[(（][^)）]*[)）]/g, "").trim() || gloss.replace(/[()（）]/g, "").trim();
}
