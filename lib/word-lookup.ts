import {
  characterCue,
  characterNote,
  exampleSentence,
  getLearnable,
  learnableByHanzi,
  radicalFor,
  radicalIsMeaningful,
} from "./content";
import { hasStroke } from "./stroke-pack";
import type { Learnable, Localized, Sentence } from "./types";

const HAN_CHAR = /\p{Script=Han}/u;

export type CharacterBreakdown = {
  char: string;
  pinyin?: string;
  gloss?: Localized;
  parts?: string;
  note?: Localized;
  radical?: { variant: string; gloss: Localized; hint: Localized };
};

export type WordBreakdown = {
  item?: Learnable;
  hanzi: string;
  pinyin: string;
  pinyinSpoken?: string;
  gloss?: Localized;
  extraSenses: Localized[];
  example?: Sentence;
  chars: CharacterBreakdown[];
  strokeChars: string[];
};

/**
 * Resolve dictionary metadata and per-character decomposition (pinyin, character notes,
 * radical hints, extra senses, and stroke availability) for any tapped word or character.
 */
export function lookupWord(query: {
  itemId?: string;
  hanzi: string;
  pinyin?: string;
}): WordBreakdown {
  const byId = query.itemId ? getLearnable(query.itemId) : undefined;
  const item = byId ?? learnableByHanzi(query.hanzi);
  const hanzi = item?.hanzi ?? query.hanzi;
  const pinyin = query.pinyin || item?.pinyin || "";
  const pinyinSpoken = item && item.pinyinSpoken !== pinyin ? item.pinyinSpoken : undefined;
  const extraSenses = (item?.senses ?? []).slice(1).map((sense) => sense.gloss);
  const example = item ? exampleSentence(item) : undefined;

  const uniqueChars = [...new Set([...hanzi])].filter((ch) => HAN_CHAR.test(ch));
  const multiChar = uniqueChars.length > 1 || [...hanzi].filter((ch) => HAN_CHAR.test(ch)).length > 1;

  const chars: CharacterBreakdown[] = [];
  for (const ch of uniqueChars) {
    const cue = characterCue(ch, item?.id);
    const note = characterNote(ch);
    const radical = !note && radicalIsMeaningful(ch) ? radicalFor(ch) : undefined;
    const standalone = multiChar ? learnableByHanzi(ch) : undefined;
    const charPinyin = cue?.pinyin ?? standalone?.pinyin;
    const charGloss = standalone?.gloss ?? (!item ? cue?.gloss : undefined);

    if (multiChar || note || radical || charGloss) {
      chars.push({
        char: ch,
        ...(charPinyin ? { pinyin: charPinyin } : {}),
        ...(charGloss ? { gloss: charGloss } : {}),
        ...(note?.parts ? { parts: note.parts } : {}),
        ...(note ? { note: note.note } : {}),
        ...(radical ? { radical: { variant: radical.variant, gloss: radical.gloss, hint: radical.hint } } : {}),
      });
    }
  }

  const allHan = [...hanzi].filter((ch) => HAN_CHAR.test(ch));
  const strokeChars = allHan.length <= 2 ? allHan.filter(hasStroke) : [];

  return {
    item,
    hanzi,
    pinyin,
    ...(pinyinSpoken ? { pinyinSpoken } : {}),
    ...(item?.gloss ? { gloss: item.gloss } : {}),
    extraSenses,
    ...(example ? { example } : {}),
    chars,
    strokeChars,
  };
}
