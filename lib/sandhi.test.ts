import assert from "node:assert/strict";
import test from "node:test";
import lexicon from "@/content/lexicon/words.json";
import { getLearnable } from "./content";
import { pinyinChoices } from "./assemble";
import { sandhi, spokenPinyin } from "./sandhi";

const words = (...rows: [string, string][]) => rows.map(([hanzi, numbered]) => ({ hanzi, numbered }));

test("不 changes only before a fourth tone and preserves lexical neutral 不", () => {
  assert.equal(spokenPinyin(words(["不", "bu4"], ["是", "shi4"])), "búshì");
  assert.equal(spokenPinyin(words(["不", "bu4"], ["好", "hao3"])), "bùhǎo");
  assert.equal(spokenPinyin(words(["对", "dui4"], ["不", "bu5"], ["起", "qi3"])), "duìbuqǐ");
});

test("一 changes before tone 4 or tones 1–3 and stays first tone in numbers and ordinals", () => {
  assert.equal(spokenPinyin(words(["一", "yi1"], ["个", "ge4"])), "yígè");
  assert.equal(spokenPinyin(words(["一", "yi1"], ["点儿", "dian3r"])), "yìdiǎnr");
  assert.equal(spokenPinyin(words(["第", "di4"], ["一", "yi1"], ["课", "ke4"])), "dìyīkè");
  assert.equal(spokenPinyin(words(["十", "shi2"], ["一", "yi1"], ["点", "dian3"])), "shíyīdiǎn");
  assert.equal(spokenPinyin(words(["一", "yi1"], ["百", "bai3"])), "yībǎi");
  assert.equal(spokenPinyin(words(["一", "yi1"])), "yī");
});

test("a third-tone pair is spoken with a rising first syllable and displayed with lexical tones", () => {
  const nihao = words(["你", "ni3"], ["好", "hao3"]);
  assert.deepEqual(sandhi(nihao, true), ["ni2", "hao3"]);
  assert.equal(spokenPinyin(nihao), "nǐhǎo");
  assert.deepEqual(sandhi(words(["你", "ni3"], ["，", ""], ["好", "hao3"]), true), ["ni3", "", "hao3"]);
});

test("all lexicon entries produce the recorded spoken form", () => {
  for (const word of lexicon.words) {
    assert.equal(spokenPinyin(word.syllables, word.pinyin), word.pinyinSpoken, word.id);
  }
  const word = getLearnable("hsk1-w007")!;
  assert.equal(word.pinyin, "bùkèqi");
  assert.equal(word.pinyinSpoken, "búkèqi");
  assert.ok(pinyinChoices(word.id, [word.id], [], "test").includes(word.pinyin));
  assert.ok(!pinyinChoices(word.id, [word.id], [], "test").includes(word.pinyinSpoken));
});
