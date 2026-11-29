import assert from "node:assert/strict";
import test from "node:test";
import { getLearnable, getUnit } from "./content";
import { allReadings, knownRatio, knownThrough, readingsForUnit, toTraditional } from "./readings";

test("every reading token is a known word with pinyin, punctuation has none", () => {
  for (const reading of allReadings()) {
    assert.ok(reading.title.zh && reading.title.es && reading.title.en, reading.id);
    for (const sentence of reading.sentences) {
      assert.equal(sentence.tokens.map((token) => token.text).join(""), sentence.hanzi, sentence.id);
      assert.ok(sentence.translation.es && sentence.translation.en, sentence.id);
      for (const token of sentence.tokens) {
        if (token.kind === "punct") {
          assert.equal(token.pinyin, undefined, sentence.id);
          continue;
        }
        const id = token.wordId ?? token.supportId ?? "";
        assert.ok(getLearnable(id), `${sentence.id}: ${token.text}`);
        assert.ok(token.pinyin, `${sentence.id}: ${token.text}`);
      }
    }
  }
});

test("each reading links to real units and is mostly known words at its first unit", () => {
  for (const reading of allReadings()) {
    for (const unitId of reading.unitIds) assert.ok(getUnit(unitId), `${reading.id}: ${unitId}`);
    const first = reading.unitIds[0]!;
    const ratio = knownRatio(reading, knownThrough(first));
    assert.ok(ratio >= 0.9, `${reading.id} at ${first}: ${(ratio * 100).toFixed(0)}% known`);
  }
});

test("unit 1 has a reading at its end", () => {
  assert.equal(readingsForUnit("hsk1-u01")[0]?.id, "read-hello");
});

test("traditional conversion changes only characters that differ", () => {
  assert.equal(toTraditional("我们去饭店"), "我們去飯店");
  assert.equal(toTraditional("你好"), "你好");
});
