import { readFileSync } from "node:fs";
import { vocabularyThrough, segment, tokenPinyin, sentencePinyin } from "../validate/linguistic.mjs";
import { copyProblems } from "../validate/copy.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));

export function createHsk3Context() {
  const rawWords = read("content/lexicon/words.json");
  const words = Array.isArray(rawWords) ? rawWords : rawWords.words;
  const lexicon = vocabularyThrough(words, 3);
  const namesSet = new Set(read("content/lexicon/names.json").names);
  const grammarSet = new Set(read("content/grammar/points.json").points.map((p) => p.id));
  const glyphs = new Map(read("content/lexicon/characters.json").characters.map((c) => [c.hanzi, c]));
  const c1 = read("content/levels/hsk1-2025/curriculum.json");
  const c2 = read("content/levels/hsk2-2025/curriculum.json");
  const c3 = read("content/levels/hsk3-2025/curriculum.json");
  const taughtIds = new Set(
    [...c1.units, ...c2.units, ...c3.units].flatMap((unit) =>
      unit.lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds]),
    ),
  );
  const errors = [];

  function chooseWord(text, hints = {}) {
    const candidates = lexicon.bySpelling.get(text) ?? [];
    const taughtCandidates = candidates.filter((word) => taughtIds.has(word.id) || namesSet.has(word.hanzi));
    if (hints[text]) {
      const picked = taughtCandidates.find((word) => word.pinyinNumbered === hints[text] || word.id.endsWith(hints[text]));
      if (picked) return picked;
    }
    return taughtCandidates[0] ?? candidates[0];
  }

  function stripHints(spec) {
    const hints = {};
    const hanzi = spec.replace(/([\u4e00-\u9fff]+)#([a-z0-9-]+)/gi, (_, word, tag) => {
      hints[word] = tag;
      return word;
    });
    return { hanzi, hints };
  }

  function buildText(spec, where) {
    const { hanzi, hints } = stripHints(spec);
    const parts = segment(hanzi, lexicon);
    const tokens = parts.map((text) => {
      if (/^[\p{P}\p{Z}]+$/u.test(text)) return { kind: "punct", text };
      const word = chooseWord(text, hints);
      if (!word) {
        errors.push(`${where}: unknown token "${text}" in "${hanzi}"`);
        return { kind: "word", text, wordId: `?${text}`, pinyin: "" };
      }
      if (!taughtIds.has(word.id) && !namesSet.has(word.hanzi)) {
        errors.push(`${where}: untaught token "${text}" (${word.id}) in "${hanzi}"`);
      }
      const variant = text !== word.hanzi ? { variantOf: word.hanzi } : {};
      return word.kind === "support"
        ? { kind: "support", text, supportId: word.id, ...variant, pinyin: word.pinyin }
        : { kind: "word", text, wordId: word.id, ...variant, pinyin: word.pinyin };
    });
    const forms = tokenPinyin(tokens, lexicon);
    const withPinyin = tokens.map((token, index) => (token.kind === "punct" ? token : { ...token, pinyin: forms[index] }));
    return { hanzi, pinyin: sentencePinyin(tokens, forms), tokens: withPinyin };
  }

  function collectWordIds(...texts) {
    const seen = new Set();
    for (const text of texts) {
      for (const token of text?.tokens ?? []) {
        const id = token.wordId ?? token.supportId;
        if (id && !id.startsWith("?")) seen.add(id);
      }
    }
    return [...seen];
  }

  function checkCopy(loc, where) {
    if (!loc?.en?.trim() || !loc?.es?.trim()) {
      errors.push(`${where}: requires non-empty en and es`);
      return;
    }
    for (const problem of copyProblems(loc.en, "en")) errors.push(`${where}.en: ${problem}`);
    for (const problem of copyProblems(loc.es, "es")) errors.push(`${where}.es: ${problem}`);
  }

  function checkGrammarIds(ids, where) {
    for (const id of ids ?? []) {
      if (!grammarSet.has(id)) errors.push(`${where}: unknown grammar id ${id}`);
    }
  }

  return { lexicon, glyphs, taughtIds, errors, chooseWord, buildText, collectWordIds, checkCopy, checkGrammarIds };
}
