/**
 * Checks typed answers. Pinyin accepts tone marks or tone numbers, with or
 * without spaces; neutral tones may be left out. Meanings accept any listed
 * gloss, ignoring case, accents, articles and notes in parentheses, and allow
 * a small typo.
 */

export type CheckResult =
  | { ok: true; kind: "exact" | "typo" }
  | { ok: false; kind: "tones" | "wrong" | "empty" };

const MARKED: Record<string, [string, number]> = {};
for (const [base, marks] of Object.entries({
  a: "āáǎà",
  e: "ēéěè",
  i: "īíǐì",
  o: "ōóǒò",
  u: "ūúǔù",
  ü: "ǖǘǚǜ",
})) {
  [...marks].forEach((mark, index) => {
    MARKED[mark] = [base, index + 1];
  });
}

/** Letters without tones, and the tones in order. Neutral tone (5 or unmarked) is dropped. */
export function splitPinyin(raw: string): { letters: string; tones: number[] } {
  const text = raw.normalize("NFC").toLowerCase().replaceAll("u:", "ü").replaceAll("v", "ü");
  let letters = "";
  const tones: number[] = [];
  for (const char of text) {
    const marked = MARKED[char];
    if (marked) {
      letters += marked[0];
      tones.push(marked[1]);
    } else if (/[1-4]/.test(char)) {
      tones.push(Number(char));
    } else if (/[a-zü]/.test(char)) {
      letters += char;
    }
  }
  return { letters, tones };
}

export function checkPinyin(input: string, expectedNumbered: string): CheckResult {
  if (!input.trim()) return { ok: false, kind: "empty" };
  const got = splitPinyin(input);
  const want = splitPinyin(expectedNumbered);
  if (got.letters !== want.letters) return { ok: false, kind: "wrong" };
  if (got.tones.join() !== want.tones.join()) return { ok: false, kind: "tones" };
  return { ok: true, kind: "exact" };
}

const ARTICLES = /^(to|the|a|an|el|la|los|las|un|una|unos|unas)\s+/;

export function normalizeMeaning(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    // Keep ñ: "año" and "ano" are different words. Drop every other accent.
    .replace(/ñ/g, "ñ")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(ARTICLES, "")
    .trim();
}

/** Every accepted answer from glosses like "to look; to watch" or "vivir; alojarse". */
export function meaningVariants(glosses: string[]): string[] {
  const out = new Set<string>();
  for (const gloss of glosses) {
    const whole = normalizeMeaning(gloss);
    if (whole) out.add(whole);
    for (const part of gloss.split(/[;,/]/)) {
      const variant = normalizeMeaning(part);
      if (variant) out.add(variant);
    }
  }
  return [...out];
}

export function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = row[j] ?? 0;
      row[j] = Math.min(above + 1, (row[j - 1] ?? 0) + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length] ?? 0;
}

function typoAllowance(length: number): number {
  if (length >= 8) return 2;
  if (length >= 4) return 1;
  return 0;
}

export function checkMeaning(input: string, glosses: string[]): CheckResult {
  const got = normalizeMeaning(input);
  if (!got) return { ok: false, kind: "empty" };
  const variants = meaningVariants(glosses);
  if (variants.includes(got)) return { ok: true, kind: "exact" };
  if (variants.some((variant) => editDistance(got, variant) <= typoAllowance(variant.length))) return { ok: true, kind: "typo" };
  return { ok: false, kind: "wrong" };
}

/** A typed sentence in Chinese: the written answer or any accepted answer, ignoring punctuation and spaces. */
export function checkSentence(input: string, sentence: { hanzi: string; acceptedAnswers?: readonly string[] }): CheckResult {
  const plain = (text: string) => text.replace(/[\p{P}\s]/gu, "");
  if (!plain(input)) return { ok: false, kind: "empty" };
  const right = [sentence.hanzi, ...(sentence.acceptedAnswers ?? [])].some((answer) => plain(answer) === plain(input));
  return right ? { ok: true, kind: "exact" } : { ok: false, kind: "wrong" };
}
