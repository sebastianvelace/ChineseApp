import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { resolveSyllabusRows } from "./hsk-syllabus";

const rows = readFileSync("data/official/hsk2025/words-L2.txt", "utf8").trim().split(/\r?\n/);
const level2 = lexicon.words.filter((word) => word.tags.hsk2025Level === 2);

test("every one of the 204 HSK 2 syllabus rows has an entry", () => {
  const resolved = resolveSyllabusRows(rows, lexicon.words as never, 2);
  assert.equal(resolved.length, 204);
  for (const row of resolved) assert.ok(row.canonicalIds.length > 0, row.official);
});

test("HSK 2 entries have Spanish and English glosses, a reading and a theme", () => {
  for (const word of level2) {
    const gloss = word.senses?.[0]?.gloss ?? (word as { gloss?: { es: string; en: string } }).gloss;
    assert.ok(gloss?.es?.trim() && gloss.en?.trim(), word.id);
    assert.ok(word.pinyin && word.pinyinNumbered && word.syllables.length > 0, word.id);
    assert.ok(word.theme, word.id);
  }
});

test("ids stay unique when a spelling has two readings or senses", () => {
  assert.equal(new Set(lexicon.words.map((word) => word.id)).size, lexicon.words.length);
  const guo = level2.filter((word) => word.hanzi === "过");
  assert.deepEqual(guo.map((word) => word.pinyin).sort(), ["guo", "guò"]);
  assert.equal(level2.filter((word) => word.hanzi === "花").length, 2);
});

test("erhua and neutral tones keep their marks", () => {
  const boy = level2.find((word) => word.hanzi === "男孩儿")!;
  assert.equal(boy.pinyin, "nánháir");
  assert.equal(boy.syllables[1]!.erhua, true);
  assert.equal(level2.find((word) => word.hanzi === "本子")!.pinyin, "běnzi");
  assert.equal(level2.find((word) => word.hanzi === "绿茶")!.pinyin, "lǜchá");
});
