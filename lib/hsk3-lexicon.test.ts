import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { resolveSyllabusRows } from "./hsk-syllabus";

const rows = readFileSync("data/official/hsk2025/words-L3.txt", "utf8").trim().split(/\r?\n/);
const level3 = lexicon.words.filter((word) => word.tags.hsk2025Level === 3);

test("every one of the 507 HSK 3 syllabus rows has an entry", () => {
  const resolved = resolveSyllabusRows(rows, lexicon.words as never, 3);
  assert.equal(resolved.length, 507);
  for (const row of resolved) assert.ok(row.canonicalIds.length > 0, row.official);
});

test("HSK 3 entries have Spanish and English glosses, a reading and a theme", () => {
  for (const word of level3) {
    const gloss = word.senses?.[0]?.gloss ?? (word as { gloss?: { es: string; en: string } }).gloss;
    assert.ok(gloss?.es?.trim() && gloss.en?.trim(), word.id);
    assert.ok(word.pinyin && word.pinyinNumbered && word.syllables.length > 0, word.id);
    assert.ok(word.theme, word.id);
  }
});

test("ids stay unique and the polyphones take the reading the syllabus lists", () => {
  assert.equal(new Set(lexicon.words.map((word) => word.id)).size, lexicon.words.length);
  const reading = (hanzi: string) => level3.filter((word) => word.hanzi === hanzi).map((word) => word.pinyin);
  assert.deepEqual(reading("长"), ["zhǎng"]);
  assert.deepEqual(reading("行"), ["háng"]);
  assert.deepEqual(reading("只"), ["zhī"]);
  assert.deepEqual(reading("种"), ["zhǒng"]);
  assert.deepEqual(level3.filter((word) => word.hanzi === "得").map((word) => word.pinyin).sort(), ["dé", "děi"]);
});

test("syllables that start with r, ü or an erhua keep their letters", () => {
  const word = (hanzi: string) => level3.find((entry) => entry.hanzi === hanzi)!;
  assert.equal(word("爱人").pinyin, "àiren");
  assert.equal(word("热情").pinyin, "rèqíng");
  assert.equal(word("女人").pinyin, "nǚrén");
  assert.equal(word("红绿灯").pinyin, "hónglǜdēng");
  assert.equal(word("一块儿").syllables.at(-1)!.erhua, true);
});
