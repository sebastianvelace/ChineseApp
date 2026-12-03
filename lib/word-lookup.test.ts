import assert from "node:assert/strict";
import test from "node:test";
import { lookupWord } from "./word-lookup";

test("lookupWord resolves compound words with character-by-character meanings and notes", () => {
  const info = lookupWord({ itemId: "w-你好-ni3hao3", hanzi: "你好" });
  assert.equal(info.hanzi, "你好");
  assert.equal(info.pinyin, "nǐhǎo");
  assert.ok(info.gloss?.es);
  assert.equal(info.chars.length, 2);
  assert.equal(info.chars[0]!.char, "你");
  assert.ok(info.chars[0]!.gloss?.en);
  assert.equal(info.chars[1]!.char, "好");
  assert.ok(info.chars[1]!.parts?.includes("女"));
  assert.deepEqual(info.strokeChars, ["你", "好"]);
});

test("lookupWord resolves single-character lookups by hanzi with stroke and radical info", () => {
  const info = lookupWord({ hanzi: "茶" });
  assert.equal(info.hanzi, "茶");
  assert.equal(info.pinyin, "chá");
  assert.ok(info.gloss?.en.includes("tea"));
  assert.deepEqual(info.strokeChars, ["茶"]);
  assert.ok(info.chars.length >= 1);
});

test("lookupWord degrades gracefully for multi-character phrases not in lexicon", () => {
  const info = lookupWord({ hanzi: "请问，今天好吗？" });
  assert.equal(info.item, undefined);
  assert.ok(info.chars.length >= 4);
  assert.equal(info.strokeChars.length, 0);
});
