import { markSyllable } from "./pinyin";

export type ToneSyllable = { hanzi: string; numbered: string };
const number = /^[零〇一二两三四五六七八九十百千万亿\d]+$/;

export function numberedTone(value: string): number {
  return Number(value.match(/[1-5]/)?.[0] ?? 0);
}

/** Punctuation and digits may be supplied as boundaries with no tone. */
export function sandhi(syllables: readonly ToneSyllable[], thirdTone = false): string[] {
  return syllables.map((syllable, index) => {
    const token = syllable.numbered;
    const tone = numberedTone(token);
    const next = syllables[index + 1];
    const following = numberedTone(next?.numbered ?? "");
    const previous = syllables[index - 1]?.hanzi ?? "";
    let changed = tone;
    if (syllable.hanzi === "不" && tone === 4 && following === 4) changed = 2;
    if (syllable.hanzi === "一" && tone === 1 && previous !== "第" && !number.test(previous) && !number.test(next?.hanzi ?? "")) {
      if (following === 4) changed = 2;
      else if (following >= 1 && following <= 3) changed = 4;
    }
    if (thirdTone && tone === 3 && following === 3) changed = 2;
    return changed === tone ? token : token.replace(/[1-5]/, String(changed));
  });
}

export function renderSyllable(numbered: string): string {
  const match = /^([a-zü]+)([1-5])(r?)$/i.exec(numbered);
  return match ? markSyllable(match[1] + match[2]) + match[3] : numbered;
}

/** Joins numbered syllables into one written word, with an apostrophe before a, o or e after the first (kě'ài). */
export function renderWord(numbered: readonly string[]): string {
  return numbered.map((value, index) => (index > 0 && /^[aeo]/i.test(value) ? "'" : "") + renderSyllable(value)).join("");
}

/** Sentence display includes the fixed tone changes of 一 and 不. Third tones stay lexical. */
export function spokenPinyin(syllables: readonly ToneSyllable[], dictionary?: string): string {
  const spoken = sandhi(syllables);
  if (dictionary && spoken.every((value, index) => syllables[index].numbered === value)) return dictionary;
  return renderWord(spoken);
}
