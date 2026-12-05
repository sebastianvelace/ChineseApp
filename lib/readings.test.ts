import assert from "node:assert/strict";
import test from "node:test";
import { allUnits, getLearnable, getUnit, isName } from "./content";
import { allReadings, knownRatio, lineGroups, knownThrough, readingHskLevel, readingsForUnit, toTraditional } from "./readings";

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

test("every reading linked after unit 10 matches its level length (60–150 HSK 1, 100–250 HSK 2, 200–400 HSK 3) with at most 2% glossed tokens", () => {
  const hsk2Ids = new Set<string>();
  const hsk3Ids = new Set<string>();
  for (const unit of allUnits().filter(({ order }) => order >= 11)) {
    const known = knownThrough(unit.id);
    for (const reading of readingsForUnit(unit.id)) {
      const level = readingHskLevel(reading.level);
      const [minChars, maxChars] = level === 3 ? [200, 400] : level === 2 ? [100, 250] : [60, 150];
      const length = reading.sentences.flatMap(({ hanzi }) => [...hanzi.matchAll(/\p{Script=Han}/gu)]).length;
      assert.ok(length >= minChars && length <= maxChars, `${unit.id} ${reading.id}: ${length} Han characters (expected ${minChars}–${maxChars})`);
      const words = reading.sentences.flatMap(({ tokens }) => tokens).filter(({ kind, text }) => kind !== "punct" && !isName(text));
      const glossed = words.filter(({ text }) => reading.glosses?.[text]);
      assert.ok(glossed.length <= words.length * .02, `${unit.id} ${reading.id}: ${glossed.length}/${words.length} glossed`);
      assert.ok(knownRatio(reading, known) >= .98, `${unit.id} ${reading.id} vocabulary`);
      if (level === 2) {
        hsk2Ids.add(reading.id);
        assert.ok(reading.question && reading.question.choices.length === 3, `${reading.id} missing 3-choice question`);
      }
      if (level === 3) {
        hsk3Ids.add(reading.id);
        assert.ok(reading.question && reading.question.choices.length === 3, `${reading.id} missing 3-choice question`);
      }
    }
  }
  assert.ok(hsk2Ids.size >= 24, `expected at least 24 HSK 2 readings, found ${hsk2Ids.size}`);
  assert.ok(hsk3Ids.size >= 40, `expected at least 40 HSK 3 readings, found ${hsk3Ids.size}`);
});

test("traditional conversion changes only characters that differ", () => {
  assert.equal(toTraditional("我们去饭店"), "我們去飯店");
  assert.equal(toTraditional("你好"), "你好");
});

test("readingHskLevel maps HSK 1, Everyday, HSK 2 and HSK 3 reading levels", () => {
  assert.equal(readingHskLevel("hsk1-2025"), 1);
  assert.equal(readingHskLevel("hsk1"), 1);
  assert.equal(readingHskLevel("everyday-situations-2025"), 1);
  assert.equal(readingHskLevel("hsk2-2025"), 2);
  assert.equal(readingHskLevel("hsk3-2025"), 3);
});

test("line groups keep punctuation on the word it belongs to", () => {
  const word = (text: string) => ({ kind: "word", text });
  const punct = (text: string) => ({ kind: "punct", text });
  const texts = (groups: { text: string }[][]) => groups.map((group) => group.map((token) => token.text).join(""));
  assert.deepEqual(texts(lineGroups([word("再见"), punct("！")])), ["再见！"]);
  assert.deepEqual(texts(lineGroups([word("他"), word("说"), punct("："), punct("“"), word("好"), punct("。"), punct("”")])), ["他", "说：", "“好。”"]);
  assert.deepEqual(texts(lineGroups([word("我"), word("是"), word("王"), word("老师"), punct("。")])), ["我", "是", "王老师。"]);
  assert.deepEqual(texts(lineGroups([word("李明"), punct("："), word("老师"), punct("，")])), ["李明：", "老师，"]);
  assert.deepEqual(texts(lineGroups([punct("“"), word("你"), punct("”")])), ["“你”"]);
  for (const reading of allReadings()) {
    for (const sentence of reading.sentences) assert.equal(texts(lineGroups(sentence.tokens)).join(""), sentence.hanzi, sentence.id);
  }
});
