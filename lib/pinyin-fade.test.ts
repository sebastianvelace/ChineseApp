import assert from "node:assert/strict";
import test from "node:test";
import { isMastered, normalizePinyinMode, showPinyinFor, showSentencePinyin } from "./pinyin-fade";

const cards = [
  { itemId: "ni", stability: 30 },
  { itemId: "hao", stability: 4 },
];

test("a word is mastered once a card reaches three weeks of stability", () => {
  assert.equal(isMastered(cards, "ni"), true);
  assert.equal(isMastered(cards, "hao"), false);
  assert.equal(isMastered(cards, "wo"), false);
});

test("auto hides pinyin only on mastered words", () => {
  assert.equal(showPinyinFor("auto", cards, "ni"), false);
  assert.equal(showPinyinFor("auto", cards, "hao"), true);
  assert.equal(showPinyinFor("auto", cards, "wo"), true);
  assert.equal(showPinyinFor("always", cards, "ni"), true);
  assert.equal(showPinyinFor("never", cards, "wo"), false);
});

test("a sentence keeps pinyin while any word is new", () => {
  assert.equal(showSentencePinyin("auto", cards, ["ni"]), false);
  assert.equal(showSentencePinyin("auto", cards, ["ni", "hao"]), true);
});

test("old saves map shown to auto and hidden to never", () => {
  assert.equal(normalizePinyinMode(undefined, true), "auto");
  assert.equal(normalizePinyinMode(undefined, false), "never");
  assert.equal(normalizePinyinMode("always", false), "always");
});
