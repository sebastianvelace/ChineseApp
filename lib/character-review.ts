import { characterCue, getLearnable, type CharacterCue } from "./content";
import { shuffle } from "./shuffle";
import type { Locale } from "./types";

const ROUND_SIZE = 6;

export function seenCharacters(ids: Iterable<string>): (CharacterCue & { itemId: string })[] {
  const words = [...ids].map(getLearnable).filter((word) => word !== undefined);
  // A character seen on its own has a more specific sense than a compound example.
  words.sort((a, b) => Number([...b.hanzi].length === 1) - Number([...a.hanzi].length === 1));
  const result = new Map<string, CharacterCue & { itemId: string }>();
  for (const word of words) {
    for (const char of word.hanzi) {
      if (!/\p{Script=Han}/u.test(char) || result.has(char)) continue;
      const cue = characterCue(char, word.id);
      if (cue) result.set(char, { ...cue, itemId: word.id });
    }
  }
  return [...result.values()];
}

export function characterQuestions(cues: readonly CharacterCue[], locale: Locale, seed: string) {
  const cueKey = (cue: CharacterCue) => JSON.stringify([cue.pinyin, cue.gloss[locale], Boolean(cue.context)]);
  return shuffle(cues, seed).slice(0, ROUND_SIZE).flatMap((cue, index) => {
    const distinct = new Map([[cueKey(cue), cue]]);
    for (const other of shuffle(cues, `${seed}:${cue.char}`)) {
      if (!distinct.has(cueKey(other))) distinct.set(cueKey(other), other);
      if (distinct.size === 4) break;
    }
    if (distinct.size < 2) return [];
    return [{ cue, fromHanzi: index % 2 === 0, choices: shuffle([...distinct.values()], `${seed}:choices:${cue.char}`) }];
  });
}

export function characterTraceRound<T extends CharacterCue>(cues: readonly T[], seed: string): T[] {
  return shuffle(cues, seed).slice(0, ROUND_SIZE);
}
