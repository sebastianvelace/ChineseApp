import { createRequire } from "node:module";
import { walk } from "../content-model.mjs";

const require = createRequire(import.meta.url);
const { numberedTone, renderSyllable, sandhi, spokenPinyin } = require("../../lib/sandhi.ts");

const punctuation = /[\p{P}\p{Z}]/u;
const digits = /^\d+$/;
const equivalents = { "。": ".", "，": ",", "？": "?", "！": "!", "：": ":", "；": ";", "、": "," };
const pinyinKey = (value) => value?.normalize("NFC").toLowerCase().replace(/[’'\s]/g, "");
const matches = (a, b) => pinyinKey(a) === pinyinKey(b);

/** Words a course file may use: its own level and below (support words and names always). */
export function vocabularyThrough(words, level) {
  return vocabulary(words.filter((word) => !((word.tags?.hsk2025Level ?? 0) > level)));
}

/**
 * The highest word level a content file may segment with. HSK 1 files keep level 2 because some
 * support words they teach (后面, 前面, 下面) are tagged HSK 2 in the syllabus; Everyday routes use 2 too.
 */
export function fileLevel(file) {
  const match = file.match(/^(?:levels\/hsk(\d)-2025\/|exams\/hsk(\d)-)/);
  return match ? Math.max(2, Number(match[1] ?? match[2])) : 2;
}

export function vocabulary(words) {
  const byId = new Map(words.map((word) => [word.id, word]));
  const bySpelling = new Map();
  for (const word of words) {
    for (const text of [word.hanzi, ...Object.keys(word.variants ?? {})]) {
      const entries = bySpelling.get(text) ?? [];
      entries.push(word);
      bySpelling.set(text, entries);
    }
  }
  return { byId, bySpelling, maxLength: Math.max(1, ...[...bySpelling.keys()].map((word) => [...word].length)) };
}

/** Longest match in either direction, with punctuation and number runs as boundaries. */
export function segment(hanzi, lexicon, reverse = false) {
  const chars = [...hanzi];
  const tokens = [];
  let cursor = reverse ? chars.length : 0;
  const slice = (length) => reverse ? chars.slice(cursor - length, cursor).join("") : chars.slice(cursor, cursor + length).join("");
  while (reverse ? cursor > 0 : cursor < chars.length) {
    const remaining = reverse ? cursor : chars.length - cursor;
    let size = 1;
    let text = slice(size);
    if (digits.test(text)) {
      while (size < remaining && digits.test(slice(size + 1))) text = slice(++size);
    } else if (!punctuation.test(text)) {
      for (let length = Math.min(remaining, lexicon.maxLength); length >= 1; length -= 1) {
        const candidate = slice(length);
        if (!(lexicon.bySpelling.has(candidate) || lexicon.names?.has(candidate))) continue;
        text = candidate;
        size = length;
        break;
      }
    }
    if (text.trim()) tokens.push(text);
    cursor += reverse ? -size : size;
  }
  return reverse ? tokens.reverse() : tokens;
}

function formsFor(tokens, lexicon) {
  return tokens.map((token) => {
    const word = lexicon.byId.get(token.wordId ?? token.supportId);
    if (!word) return [{ hanzi: token.text, numbered: "" }];
    if (token.variantOf) {
      const numbered = word.variants?.[token.text];
      return [{ hanzi: token.text, numbered: numbered ?? "" }];
    }
    return word.syllables;
  });
}

export function tokenPinyin(tokens, lexicon) {
  const groups = formsFor(tokens, lexicon);
  const changed = sandhi(groups.flat());
  let cursor = 0;
  return groups.map((group, index) => {
    const chunk = changed.slice(cursor, cursor + group.length);
    cursor += group.length;
    const token = tokens[index];
    if (token.kind === "punct") return undefined;
    if (token.kind === "digits") return token.text;
    const word = lexicon.byId.get(token.wordId ?? token.supportId);
    if (word && !token.variantOf && chunk.every((part, i) => part === group[i].numbered)) return word.pinyin;
    return chunk.map(renderSyllable).join("");
  });
}

export function sentencePinyin(tokens, forms) {
  return tokens.map((token, index) => token.kind === "punct" ? (equivalents[token.text] ?? token.text) : ` ${forms[index] ?? ""}`)
    .join("").trim();
}

export function linguisticProblems(model) {
  const problems = [];
  const names = new Set(model.names);
  const lexicon = { ...vocabulary(model.words), names };
  const legacySpellings = { ...vocabulary(model.words.filter((word) => word.legacyIds.length)), names };
  for (const word of model.words) {
    const numbered = word.syllables.map((syllable) => syllable.numbered).join("");
    const marked = word.syllables.map(({ numbered }) => renderSyllable(numbered)).join("");
    const spoken = spokenPinyin(word.syllables, word.pinyin);
    if (!matches(numbered, word.pinyinNumbered) || !matches(marked, word.pinyin) ||
        word.syllables.some(({ tone, numbered, pinyin }) => tone !== numberedTone(numbered) || !matches(renderSyllable(numbered), pinyin))) {
      problems.push(`lexicon/words.json ${word.id} has inconsistent dictionary pinyin`);
    }
    if (!matches(spoken, word.pinyinSpoken)) problems.push(`lexicon/words.json ${word.id} expects spoken pinyin ${spoken}`);
    if (word.syllables.map(({ hanzi }) => hanzi).join("") !== word.hanzi) problems.push(`lexicon/words.json ${word.id} syllables do not reproduce ${word.hanzi}`);
  }
  for (const [file, contents] of Object.entries(model.files)) {
    const spellingsInCourse = (file.startsWith("levels/") && file.includes("-2025/")) || file.startsWith("exams/")
      ? { ...vocabularyThrough(model.words, fileLevel(file)), names }
      : legacySpellings;
    walk(contents, file, (row, path) => {
      if (!Array.isArray(row.tokens)) return;
      const hanzi = row.hanzi ?? row.zh;
      const where = `${path} ${row.id ?? hanzi}`;
      const spellings = row.tokens.map(({ text }) => text);
      if (spellings.join("") !== hanzi?.replace(/\s/g, "")) problems.push(`${where} tokens do not reproduce hanzi`);
      const candidates = [segment(hanzi ?? "", spellingsInCourse), segment(hanzi ?? "", spellingsInCourse, true)];
      if (!candidates.some((candidate) => JSON.stringify(candidate) === JSON.stringify(spellings))) {
        problems.push(`${where} segmentation ${spellings.join("|")} differs from ${candidates.map((parts) => parts.join("|")).join(" or ")}`);
      }
      const expected = tokenPinyin(row.tokens, lexicon);
      for (const [index, token] of row.tokens.entries()) {
        if (token.kind !== "punct" && (!expected[index] || !matches(expected[index], token.pinyin))) {
          problems.push(`${where} ${token.text} expects ${expected[index] || "(lexicon form)"} in pinyin, found ${token.pinyin}`);
        }
      }
      if (row.pinyin !== undefined && !matches(row.pinyin, sentencePinyin(row.tokens, expected))) {
        problems.push(`${where} expects sentence pinyin ${sentencePinyin(row.tokens, expected)}, found ${row.pinyin}`);
      }
    });
  }
  return problems;
}
