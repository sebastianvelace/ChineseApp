/**
 * Brings course pinyin in line with the lexicon after a lexicon fix.
 * Run: node --import tsx scripts/sync-pinyin.mjs        (writes)
 *      node --import tsx scripts/sync-pinyin.mjs --check (fails if anything is out of date)
 *
 * Words: the dictionary form gains the apostrophe before a, o or e syllables (kě'ài).
 * Course rows: a token whose pinyin no longer matches its word (ignoring spaces and apostrophes
 * changes nothing; a different syllable does) is rewritten, and so is the sentence line.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentDirectory, loadContent, walk } from "./content-model.mjs";
import { sentencePinyin, tokenPinyin, vocabulary } from "./validate/linguistic.mjs";

const require = createRequire(import.meta.url);
const { renderWord, spokenPinyin } = require("../lib/sandhi.ts");

const check = process.argv.includes("--check");
const dir = fileURLToPath(contentDirectory).replace(/\/$/, "");
const model = loadContent(dir);
const changes = [];

const lexiconPath = join(dir, "lexicon/words.json");
const lexicon = JSON.parse(readFileSync(lexiconPath, "utf8"));
for (const word of lexicon.words) {
  const written = renderWord(word.syllables.map(({ numbered }) => numbered));
  // Only add apostrophes: hand-spaced forms ("nǐ hǎo") keep their spacing.
  if (written.includes("'") && !word.pinyin.includes("'") && strip(written) === strip(word.pinyin)) {
    changes.push(`lexicon/words.json ${word.id}: ${word.pinyin} → ${written}`);
    word.pinyin = written;
  }
  const spoken = spokenPinyin(word.syllables, word.pinyin);
  if (spoken.includes("'") && !word.pinyinSpoken.includes("'") && strip(spoken) === strip(word.pinyinSpoken)) {
    word.pinyinSpoken = spoken;
  }
}
const words = vocabulary(lexicon.words);
const lookup = { ...words, names: new Set(model.names) };

const touched = new Set();
for (const [file, contents] of Object.entries(model.files)) {
  if (file === "lexicon/words.json") continue;
  walk(contents, file, (row, path) => {
    if (!Array.isArray(row.tokens)) return;
    const expected = tokenPinyin(row.tokens, lookup);
    let changed = false;
    row.tokens.forEach((token, index) => {
      if (token.kind === "punct" || !expected[index] || token.pinyin === expected[index]) return;
      // Same syllables, different spacing or apostrophes: keep unless the word now writes an apostrophe.
      if (strip(token.pinyin) === strip(expected[index]) && !expected[index].includes("'")) return;
      changes.push(`${path} ${token.text}: ${token.pinyin} → ${expected[index]}`);
      token.pinyin = expected[index];
      changed = true;
    });
    if (changed && row.pinyin !== undefined) {
      const line = sentencePinyin(row.tokens, expected);
      row.pinyin = /^\p{Lu}/u.test(row.pinyin) ? line.charAt(0).toUpperCase() + line.slice(1) : line;
    }
    if (changed) touched.add(file);
  });
}

if (check) {
  if (changes.length) {
    console.error(changes.join("\n"));
    console.error(`${changes.length} pinyin forms are out of date. Run node --import tsx scripts/sync-pinyin.mjs`);
    process.exit(1);
  }
  console.log("pinyin in sync");
} else {
  writeFileSync(lexiconPath, JSON.stringify(lexicon, null, 2) + "\n");
  for (const file of touched) writeFileSync(join(dir, file), JSON.stringify(model.files[file], null, 2) + "\n");
  console.log(changes.join("\n"));
  console.log(`${changes.length} changes in ${touched.size + 1} files`);
}

function strip(value) {
  return value.normalize("NFC").toLowerCase().replace(/[’'\s]/g, "");
}
