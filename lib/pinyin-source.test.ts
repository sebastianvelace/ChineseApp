import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { renderWord } from "./sandhi";

/** Letters only: tones, spaces, apostrophes and the ü/v spelling do not count. */
const letters = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[\d\s'’-]/g, "").replaceAll("v", "u");

// The official HSK 3.0 table: written pinyin and the CEDICT reading for every syllabus word.
const readings = new Map<string, Set<string>>();
for (const line of readFileSync(new URL("../data/official/gf2021/hsk30.csv", import.meta.url), "utf8").trim().split(/\r?\n/).slice(1)) {
  const [, simplified, , pinyin, , , , , , , cedict] = line.split(",");
  const forms = [...pinyin.split(/[|/]/), ...[...(cedict ?? "").matchAll(/\[([^\]]+)\]/g)].map((match) => match[1].replace(/\br5?\b/g, "r"))];
  for (const hanzi of simplified.split("|")) {
    const set = readings.get(hanzi) ?? new Set<string>();
    for (const form of forms) if (form) set.add(letters(form));
    readings.set(hanzi, set);
  }
}

test("every syllabus word spells its pinyin like the official table", () => {
  const wrong = lexicon.words
    .filter((word) => word.tags && "hsk2025Level" in word.tags && readings.has(word.hanzi))
    .filter((word) => !readings.get(word.hanzi)!.has(letters(word.syllables.map(({ numbered }) => numbered).join(""))))
    .map((word) => `${word.hanzi} ${word.pinyin} (table: ${[...readings.get(word.hanzi)!].join(" / ")})`);
  assert.deepEqual(wrong, []);
});

test("dictionary pinyin writes the apostrophe before a, o or e syllables", () => {
  const missing = lexicon.words
    .filter((word) => word.syllables.slice(1).some(({ numbered }) => /^[aeo]/.test(numbered)) && !word.pinyin.includes("'"))
    .map((word) => `${word.hanzi} ${word.pinyin}`);
  assert.deepEqual(missing, []);
});

test("renderWord marks syllable boundaries", () => {
  assert.equal(renderWord(["ke3", "ai4"]), "kě'ài");
  assert.equal(renderWord(["nv3", "er2"]), "nǚ'ér");
  assert.equal(renderWord(["sheng1", "ri4"]), "shēngrì");
  assert.equal(renderWord(["xi1", "an1"]), "xī'ān");
});

test("得 has its three readings: the particle de, the verb dé and děi (must)", () => {
  const de = lexicon.words.filter((word) => word.hanzi === "得").map((word) => `${word.pinyinNumbered} ${word.senses?.[0]?.gloss.en ?? ""}`);
  assert.ok(de.some((entry) => entry.startsWith("de5 ") && /particle/i.test(entry)), de.join(", "));
  assert.ok(de.some((entry) => entry.startsWith("de2 ")), de.join(", "));
  assert.ok(de.some((entry) => entry.startsWith("dei3 ")), de.join(", "));
});
