import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assembleLesson, assembleUnitTest, distractorTiles, pinyinChoices } from "./assemble";
import { allUnits, contentTokens, exampleSentence, findLesson, getLearnable, getSentence, keepsCards } from "./content";

function hanzi(id: string): string {
  return getLearnable(id)?.hanzi ?? id;
}

test("starter tone listening uses isolated syllables, not compounds with tone sandhi", () => {
  const tones = assembleLesson("h25-u01-l1").filter((item) => item.type === "tone");
  assert.deepEqual(tones.map(({ itemId, tone }) => [hanzi(itemId), tone]), [["您", 2], ["你", 3]]);
});

test("lesson 1 is stable, teaches four words, and stays inside that set", () => {
  const first = assembleLesson("hsk1-u01-l1", [], "1.0.0");
  const second = assembleLesson("hsk1-u01-l1", [], "1.0.0");
  assert.deepEqual(first, second);
  const lesson = findLesson("hsk1-u01-l1")?.lesson;
  assert.ok(lesson);
  const allowed = new Set([...lesson.targetWordIds, ...lesson.supportTargetIds]);
  assert.deepEqual(
    first.filter((item) => item.type === "teach").map((item) => hanzi(item.itemId)),
    ["你", "好", "我", "是"],
  );
  for (const item of first) {
    if ("itemId" in item && item.itemId) assert.ok(allowed.has(item.itemId), item.itemId);
    if (item.type === "meaning") {
      for (const option of item.options) assert.ok(allowed.has(option), option);
    }
    if (item.type === "teach-set") {
      for (const id of item.itemIds) assert.ok(allowed.has(id));
    }
  }
  const stroke = first.find((item) => item.type === "stroke");
  assert.ok(stroke && stroke.type === "stroke");
  assert.equal(stroke.itemId, "w-你-ni3");
  assert.equal(stroke.char, "你");
  const radicals = first.filter((item) => item.type === "radical");
  assert.equal(radicals.length, 2);
  for (const radical of radicals) {
    assert.equal(radical.type, "radical");
    assert.ok(allowed.has(radical.itemId));
  }
  const ni = first.find((item) => item.type === "pinyin" && hanzi(item.itemId) === "你");
  assert.ok(ni && ni.type === "pinyin");
  assert.deepEqual([...ni.options].sort(), ["nì", "ní", "nī", "nǐ"]);
  assert.deepEqual(
    first.map((item) => item.type),
    [
      "teach",
      "teach",
      "teach",
      "teach",
      "meaning",
      "meaning",
      "meaning",
      "meaning",
      "pinyin",
      "pinyin",
      "pinyin",
      "pinyin",
      "tone",
      "tone",
      "build",
      "blank",
      "radical",
      "radical",
      "stroke",
    ],
  );
});

test("an everyday lesson skips a word already seen on HSK", () => {
  const items = assembleLesson("ev-u01-l1", ["w-你-ni3"], "1.0.0");
  assert.equal(items.some((item) => item.type === "teach" && item.itemId === "w-你-ni3"), false);
  assert.equal(items.some((item) => item.type === "meaning" && item.itemId === "w-你-ni3"), true);
  assert.equal(items.find((item) => item.type === "teach")?.itemId, "w-好-hao3");
});

test("a support word uses a sentence from its own lesson", () => {
  const items = assembleLesson("ev-u06-l3", [], "1.0.0");
  const card = items.find((item) => item.type === "teach" && item.itemId === "w-吧-ba5");
  assert.ok(card && card.type === "teach");
  assert.equal(card.exampleId?.startsWith("ev-u06-l3"), true);
  const sentence = getSentence(card.exampleId ?? "");
  assert.equal(sentence?.tokens.some((token) => token.wordId === "w-吧-ba5"), true);
  assert.equal(items.find((item) => item.type === "teach")?.showGrammar, true);
});

test("a lone word still gets four tone choices", () => {
  const options = pinyinChoices("w-你-ni3", ["w-你-ni3"], [], "practice");
  assert.deepEqual([...options].sort(), ["nì", "ní", "nī", "nǐ"]);
});

test("a seen word skips its teach card and its pinyin question", () => {
  const lesson = findLesson("hsk1-u01-l1")?.lesson;
  assert.ok(lesson);
  const seenId = lesson.targetWordIds[0] ?? "";
  const items = assembleLesson("hsk1-u01-l1", [seenId], "1.0.0");
  assert.equal(items.filter((item) => item.type === "teach").length, 3);
  assert.equal(items.some((item) => item.type === "teach" && item.itemId === seenId), false);
  assert.equal(items.some((item) => item.type === "pinyin" && item.itemId === seenId), false);
  assert.equal(items.some((item) => item.type === "meaning" && item.itemId === seenId), true);
});

test("a blank is omitted when the next sentence has none of the lesson words", () => {
  const items = assembleLesson("ev-u06-l3", [], "1.0.0");
  assert.equal(items.some((item) => item.type === "blank"), false);
});

test("the blank is the next sentence and its choices come from the lesson", () => {
  const lesson = findLesson("hsk1-u01-l1")?.lesson;
  assert.ok(lesson);
  const items = assembleLesson("hsk1-u01-l1", [], "1.0.0");
  const build = items.find((item) => item.type === "build");
  const blank = items.find((item) => item.type === "blank");
  assert.ok(build && build.type === "build");
  assert.ok(blank && blank.type === "blank");
  const buildIndex = lesson.sentenceIds.indexOf(build.sentenceId);
  const expectedBlank = lesson.sentenceIds[(buildIndex + 1) % lesson.sentenceIds.length];
  assert.equal(blank.sentenceId, expectedBlank);
  const sentence = getSentence(blank.sentenceId);
  assert.ok(sentence);
  const answer = sentence.tokens.filter((token) => token.kind !== "punct")[blank.blankAt]?.text;
  assert.ok(answer && blank.options.includes(answer));
  const pool = new Set<string>();
  for (const id of lesson.sentenceIds) {
    for (const token of getSentence(id)?.tokens ?? []) {
      if (token.kind !== "punct") pool.add(token.text);
    }
  }
  for (const id of lesson.targetWordIds) pool.add(getLearnable(id)?.hanzi ?? "");
  for (const option of blank.options) assert.ok(pool.has(option), option);
});

test("a number set is one teach card, with pinyin on 1, 3, 5, and the last", () => {
  const lesson = findLesson("hsk1-u04-l1")?.lesson;
  assert.ok(lesson);
  assert.equal(lesson.presentation, "set");
  const items = assembleLesson("hsk1-u04-l1", [], "1.0.0");
  assert.equal(items.filter((item) => item.type === "teach-set").length, 1);
  assert.equal(items.filter((item) => item.type === "teach").length, 0);
  assert.equal(items.some((item) => item.type === "blank" || item.type === "radical" || item.type === "stroke"), false);
  const targets = [...lesson.targetWordIds, ...lesson.supportTargetIds];
  const wanted = new Set([0, 2, 4, targets.length - 1].map((index) => targets[index]));
  const asked = items.filter((item) => item.type === "pinyin").map((item) => item.itemId);
  assert.deepEqual(asked, [...wanted]);
  const toneHanzi = items.filter((item) => item.type === "tone").map((item) => hanzi(item.itemId));
  assert.deepEqual(toneHanzi.filter((text) => ["一", "四", "十"].includes(text)), toneHanzi);
  assert.ok(toneHanzi.includes("一"));
  const build = items.find((item) => item.type === "build");
  assert.ok(build && build.type === "build");
});

test("radical quizzes prefer a one-character word", () => {
  const hello = assembleLesson("hsk1-u02-l1", [], "1.0.0").filter((item) => item.type === "radical");
  assert.deepEqual(hello.map((item) => (item.type === "radical" ? item.char : "")), ["叫", "呢"]);
  const weather = assembleLesson("hsk1-u14-l1", [], "1.0.0").filter((item) => item.type === "radical");
  assert.equal(weather[0] && weather[0].type === "radical" ? weather[0].char : "", "热");
});

test("a support word's example is from its own lesson", () => {
  const item = getLearnable("w-吧-ba5");
  assert.ok(item);
  assert.equal(exampleSentence(item)?.id.startsWith("ev-u06-l3"), true);
  assert.equal(exampleSentence(getLearnable("w-你-ni3")!)?.hanzi, "你好！");
});

test("gloss-only support does not get practice cards", () => {
  assert.equal(keepsCards("w-你-ni3"), true);
  assert.equal(keepsCards("w-吧-ba5"), true);
  assert.equal(keepsCards("w-们-men5"), true);
  assert.equal(keepsCards("sup-li3"), false);
});

test("sentence building uses 4 to 6 tiles when the lesson has such a sentence, plus distractors", () => {
  for (const unit of allUnits()) {
    for (const lesson of unit.lessons) {
      const build = assembleLesson(lesson.id, [], "1.0.0").find((item) => item.type === "build");
      if (!build || build.type !== "build") continue;
      const sentence = getSentence(build.sentenceId);
      assert.ok(sentence);
      const texts = sentence.tokens.filter((token) => token.kind !== "punct").map((token) => token.text);
      const hasFit = lesson.sentenceIds.some((id) => {
        const n = (getSentence(id)?.tokens ?? []).filter((token) => token.kind !== "punct").length;
        return n >= 4 && n <= 6;
      });
      if (hasFit && lesson.presentation !== "set") assert.ok(texts.length >= 4 && texts.length <= 6, `${lesson.id}: ${sentence.hanzi}`);
      // Distractors come only from known words; the very first lessons may know too few for two.
      if (lesson.order > 1 || unit.order > 1) assert.ok(build.extras.length >= 2, lesson.id);
      for (const extra of distractorTiles(build.extras, texts, sentence.acceptedAnswers ?? [])) assert.ok(!texts.includes(extra), `${lesson.id}: ${extra}`);
      assert.equal(build.order.length, texts.length + build.extras.length);
    }
  }
});

test("a unit test checks the unit's words without teaching cards", () => {
  const unit = allUnits()[1]!;
  const items = assembleUnitTest(unit);
  assert.ok(items.length >= 8 && items.length <= 12, String(items.length));
  assert.equal(items.some((item) => item.type === "teach" || item.type === "teach-set"), false);
  const targets = new Set(unit.lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds]));
  for (const item of items) if (item.type === "meaning") assert.ok(targets.has(item.itemId));
});

test("HSK 2 writing lessons emit component completion and sentence pinyin writing items", () => {
  const l3 = assembleLesson("h2-u01-l3", []);
  const comp = l3.find((item) => item.type === "component");
  const writeSentence = l3.find((item) => item.type === "write-sentence");
  assert.ok(comp && comp.type === "component");
  assert.equal(comp.char, "间");
  assert.ok(comp.pattern.includes("____"));
  assert.equal(new Set(comp.options).size, 4);
  assert.ok(comp.options.includes(comp.answer));
  assert.ok(writeSentence && writeSentence.type === "write-sentence");
  assert.equal(writeSentence.char, "间");
  assert.equal(writeSentence.charPinyin, "jiān");

  const hsk2WritingLessons = allUnits()
    .filter((unit) => unit.levelId === "hsk2-2025")
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => (lesson.writing?.length ?? 0) > 0);
  assert.equal(hsk2WritingLessons.length, 15);
  for (const lesson of hsk2WritingLessons) {
    const items = assembleLesson(lesson.id, []);
    const comps = items.filter((item) => item.type === "component");
    const writes = items.filter((item) => item.type === "write-sentence");
    const expected = lesson.writing?.length ?? 0;
    assert.equal(comps.length, expected, lesson.id);
    assert.equal(writes.length, expected, lesson.id);
    for (const c of comps) {
      assert.equal(new Set(c.options).size, 4, `${lesson.id}:${c.char}`);
      assert.ok(c.options.includes(c.answer), `${lesson.id}:${c.char}`);
    }
    for (const w of writes) {
      assert.ok(w.charPinyin.length > 0, `${lesson.id}:${w.char}`);
      const token = contentTokens(getSentence(w.sentenceId)!)[w.blankAt];
      assert.ok(token, `${lesson.id}:${w.sentenceId}`);
      assert.equal([...token.text][w.charIndex], w.char, `${lesson.id}:${w.sentenceId}`);
    }
  }
});

test("HSK 3 writing lessons cover all 150 handwriting characters without stroke fallback and end each unit with describe-image", () => {
  const expectedChars = readFileSync("data/official/hsk2025/handwriting-L3.txt", "utf8").trim().split(/\s+/);
  const hsk3Units = allUnits().filter((unit) => unit.levelId === "hsk3-2025");
  const written = new Set<string>();
  let describeCount = 0;

  for (const unit of hsk3Units) {
    const lastId = unit.lessons[unit.lessons.length - 1]!.id;
    for (const lesson of unit.lessons) {
      const items = assembleLesson(lesson.id, []);
      const comps = items.filter((item) => item.type === "component");
      const writes = items.filter((item) => item.type === "write-sentence");
      const describes = items.filter((item) => item.type === "describe-image");
      assert.equal(writes.length, lesson.writing?.length ?? 0, `${lesson.id} should emit write-sentence for every assigned char`);
      for (const c of comps) {
        assert.equal(new Set(c.options).size, 4, `${lesson.id}:${c.char}`);
        assert.ok(c.options.includes(c.answer), `${lesson.id}:${c.char}`);
      }
      for (const w of writes) {
        written.add(w.char);
        assert.ok(w.charPinyin.length > 0, `${lesson.id}:${w.char}`);
        const token = contentTokens(getSentence(w.sentenceId)!)[w.blankAt];
        assert.ok(token, `${lesson.id}:${w.sentenceId}`);
        assert.equal([...token.text][w.charIndex], w.char, `${lesson.id}:${w.sentenceId}`);
      }
      if (lesson.id === lastId) {
        assert.equal(describes.length, 1, `${lesson.id} should include describe-image`);
        const d = describes[0]!;
        const word = getLearnable(d.itemId);
        const sent = getSentence(d.sentenceId);
        assert.ok(word && sent && sent.hanzi.includes(word.hanzi), `${lesson.id} describe-image mismatch`);
        assert.ok(d.picture.length > 0, `${lesson.id} picture`);
        describeCount += 1;
      } else {
        assert.equal(describes.length, 0, lesson.id);
      }
    }
  }

  assert.equal(describeCount, 22);
  assert.deepEqual([...written].sort(), [...expectedChars].sort());
});
