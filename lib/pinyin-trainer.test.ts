import assert from "node:assert/strict";
import test from "node:test";
import { allUnits, getLearnable } from "./content";
import { buildRound, SECTIONS, toneOf } from "./pinyin-trainer";

const words = allUnits().flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.targetWordIds));

test("tone of a syllable from marks or numbers", () => {
  assert.equal(toneOf("mā"), 1);
  assert.equal(toneOf("lǜ"), 4);
  assert.equal(toneOf("ma5"), 5);
  assert.equal(toneOf("ma"), 5);
});

test("every section builds a full round whose answer is among the options", () => {
  for (const section of SECTIONS) {
    const round = buildRound(section, words, "seed");
    assert.ok(round.length >= 8, `${section}: ${round.length}`);
    for (const question of round) {
      if (question.kind === "type") assert.ok(question.answer, section);
      else assert.ok(question.options.includes(question.answer), `${section}: ${question.answer}`);
    }
  }
});

test("tone questions ask 1-4 about the character spoken", () => {
  for (const question of buildRound("tones", [], "x")) {
    assert.equal(question.kind, "listen");
    if (question.kind === "listen") assert.deepEqual(question.options, ["1", "2", "3", "4"]);
  }
});

test("sandhi explains 不 before a fourth tone", () => {
  const round = buildRound("sandhi", [], "y");
  const bushi = round.find((question) => question.kind === "choose" && question.prompt === "不是");
  assert.ok(bushi && bushi.kind === "choose" && bushi.answer === "bú");
});

test("dictation feedback shows the characters and their marked pinyin", () => {
  const round = buildRound("dictation", ["hsk1-w072", "hsk1-w035"], "seed");
  for (const question of round) {
    assert.equal(question.kind, "type");
    if (question.kind !== "type") continue;
    const row = getLearnable(question.itemId)!;
    assert.equal(question.reveal, `${row.hanzi} · ${row.pinyin}`);
  }
});
