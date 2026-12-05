/**
 * Adds the 204 new words of HSK 2 (2025 syllabus) to the lexicon.
 * Run with: node --import tsx scripts/author/hsk2-lexicon.mjs
 * Pinyin and traditional forms come from the vendored GF0025 table; glosses are in hsk2-glosses.txt.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { renderSyllable, renderWord, spokenPinyin, numberedTone } = require("../../lib/sandhi.ts");

const lexiconPath = new URL("../../content/lexicon/words.json", import.meta.url);
const lexicon = JSON.parse(readFileSync(lexiconPath, "utf8"));
const official = readFileSync(new URL("../../data/official/hsk2025/words-L2.txt", import.meta.url), "utf8").trim().split(/\r?\n/);
const glosses = readFileSync(new URL("./hsk2-glosses.txt", import.meta.url), "utf8").trim().split("\n").map((line) => line.split("|"));
const csv = readFileSync(new URL("../../data/official/gf2021/hsk30.csv", import.meta.url), "utf8").trim().split(/\r?\n/).slice(1).map((line) => {
  const [id, simplified, traditional, pinyin, pos, level, , , , , cedict] = line.split(",");
  return { id, simplified, traditional, pinyin, pos, level, cedict };
});

const clean = (row) => row.replace(/\d+$/, "").replace("（候）", "候");
const existingByHanzi = new Map();
for (const word of lexicon.words) existingByHanzi.set(word.hanzi, [...(existingByHanzi.get(word.hanzi) ?? []), word]);
const ids = new Set(lexicon.words.map((word) => word.id));

/** "ai4 hao4" and "hai2 r5" into syllables with the erhua merged into the previous one. */
function syllablesFor(hanzi, cedictPinyin) {
  const raw = cedictPinyin.replaceAll("u:", "v").split(" ").filter(Boolean);
  const merged = [];
  for (const part of raw) {
    if (/^r\d?$/.test(part) && merged.length) merged[merged.length - 1] += "r";
    else merged.push(part);
  }
  const chars = [...hanzi];
  const out = [];
  let at = 0;
  for (const numbered of merged) {
    const erhua = numbered.endsWith("r") && !/^[a-z]*er\d$/.test(numbered);
    const text = erhua ? chars.slice(at, at + 2).join("") : chars[at];
    at += erhua ? 2 : 1;
    // Only the erhua "r" at the end goes: 让 rang4 and 日 ri4 keep their initial.
    const marked = erhua ? numbered.slice(0, -1) : numbered;
    out.push({ hanzi: text, pinyin: renderSyllable(erhua ? `${marked.replace(/\d$/, (d) => d)}r`.replace(/(\d)r$/, "$1r") : marked), numbered: erhua ? numbered : marked, tone: numberedTone(marked), erhua });
  }
  return out;
}

let added = 0;
let retagged = 0;
const usedPositions = new Map();
official.forEach((row, index) => {
  const hanzi = clean(row);
  const [glossHanzi, es, en, pos, theme] = glosses[index] ?? [];
  if (glossHanzi !== hanzi) throw new Error(`gloss row ${index + 1} is ${glossHanzi}, expected ${hanzi}`);
  const have = existingByHanzi.get(hanzi) ?? [];
  const already = have.find((word) => word.tags?.hsk2025Level === 2 && word.tags?.hsk2025Index === index + 1);
  if (already) return;
  const position = usedPositions.get(hanzi) ?? 0;
  usedPositions.set(hanzi, position + 1);
  const matches = csv.filter((item) => item.simplified === hanzi);
  const level2 = matches.filter((item) => item.level === "2");
  const source = level2[position] ?? level2[0] ?? matches[position] ?? matches[0];
  const cedict = source?.cedict.split("|")[1]?.match(/\[([^\]]+)\]/)?.[1];
  // Rows the table cannot tell apart: the verb 过 (row 51) against the particle (row 52),
  // the structural particle 得 (row 36, neutral de, not the verb dé), and entries it lacks.
  const overrides = { 36: "de5", 51: "guo4", 52: "guo5" };
  const fallbacks = { 面: "mian4", 有时候: "you3 shi2 hou5" };
  const numberedSyllables = overrides[index + 1] ?? cedict ?? fallbacks[hanzi];
  if (!numberedSyllables) throw new Error(`no pinyin for ${hanzi}`);
  const syllables = syllablesFor(hanzi, numberedSyllables);
  const numbered = syllables.map((syllable) => syllable.numbered).join("");
  const dictionary = renderWord(syllables.map((syllable) => syllable.numbered));
  // A support word already taught in HSK 1 with the same reading is the same entry: it only gains its HSK 2 tag.
  const twin = have.find((word) => word.pinyinNumbered === numbered && word.tags?.hsk2025Level === undefined && word.kind === "support");
  if (twin) {
    twin.tags = { ...twin.tags, hsk2025Level: 2, hsk2025Index: index + 1 };
    retagged += 1;
    return;
  }
  let id = `w-${hanzi}-${numbered}`;
  while (ids.has(id)) id += "-2";
  ids.add(id);
  const posCode = pos;
  lexicon.words.push({
    id,
    legacyIds: [],
    kind: "hsk",
    hanzi,
    trad: source?.traditional?.split("|")[0] || hanzi,
    pinyin: dictionary,
    pinyinNumbered: numbered,
    pinyinSpoken: spokenPinyin(syllables, dictionary),
    syllables,
    pos: [posCode],
    senses: [{ id: `${id}-s1`, pos: posCode, level: 2, gloss: { es, en } }],
    tags: { hsk2025Level: 2, hsk2025Index: index + 1, ...(source && /^\d$/.test(source.level) ? { gf2021Level: Number(source.level) } : {}) },
    measureWords: [],
    teachSentenceId: null,
    audio: null,
    review: "pending",
    theme,
  });
  added += 1;
});
writeFileSync(lexiconPath, JSON.stringify(lexicon, null, 2) + "\n");
console.log(`added ${added} entries, retagged ${retagged} existing support words`);
