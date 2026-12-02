import assert from "node:assert/strict";
import { test } from "node:test";
import { assembleLesson, assembleReview, assembleUnitTest, distractorTiles } from "./assemble";
import { allTracks, contentTokens, getLearnable, getSentence, isName } from "./content";
import { placementQuestions } from "./placement";
import type { ExerciseItem } from "./types";

/** Hanzi of every word an exercise puts on screen: prompts, options, tiles and sentences. */
function hanziShown(item: ExerciseItem): string[] {
  const of = (id: string) => getLearnable(id)?.hanzi ?? `?${id}`;
  // Tokens by id: a token may be a variant spelling (这儿 for 这), judged by the word it belongs to.
  const sentence = (id: string | undefined) =>
    id ? contentTokens(getSentence(id)!).flatMap((token) => (token.wordId ?? token.supportId ? [isName(token.text) ? token.text : of((token.wordId ?? token.supportId)!)] : [])) : [];
  switch (item.type) {
    case "teach":
      return [of(item.itemId), ...sentence(item.exampleId)];
    case "teach-set":
      return [...item.itemIds.map(of), ...Object.values(item.exampleIds).flatMap((id) => sentence(id))];
    case "meaning":
      return item.options.map(of);
    case "pinyin":
    case "tone":
    case "radical":
    case "component":
      return [of(item.itemId)];
    case "stroke":
      return item.itemId ? [of(item.itemId)] : [];
    case "match":
      return item.itemIds.map(of);
    case "build":
      return [...sentence(item.sentenceId), ...item.extras];
    case "blank":
      return [...sentence(item.sentenceId), ...item.options];
    case "choose-sentence":
      return sentence(item.sentenceId); // Distractors only permute this sentence's original tokens.
    case "line":
    case "write-sentence":
      return sentence(item.sentenceId);
    case "describe-image":
      return [of(item.itemId), ...sentence(item.sentenceId)];
  }
}

function check(where: string, items: ExerciseItem[], known: ReadonlySet<string>) {
  const knownHanzi = new Set([...known].map((id) => getLearnable(id)?.hanzi ?? ""));
  for (const item of items) {
    for (const hanzi of hanziShown(item)) {
      assert.ok(knownHanzi.has(hanzi) || isName(hanzi), `${where} ${item.type} shows ${hanzi} before it is taught`);
    }
  }
}

test("lessons, reviews and unit tests only show words already taught in their track", () => {
  for (const track of allTracks()) {
    const known = new Set<string>();
    for (const unit of track.levels.flatMap((level) => level.units)) {
      for (const lesson of unit.lessons) {
        for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) known.add(id);
        check(lesson.id, assembleLesson(lesson.id, []), known);
      }
      check(unit.review.id, assembleReview(unit, unit.review), known);
      check(`${unit.id} test`, assembleUnitTest(unit), known);
    }
  }
});

test("no distractor tile can be part of a correct answer", () => {
  for (const track of allTracks()) {
    for (const unit of track.levels.flatMap((level) => level.units)) {
      const items = [...unit.lessons.flatMap((lesson) => assembleLesson(lesson.id, [])), ...assembleReview(unit, unit.review), ...assembleUnitTest(unit)];
      for (const item of items) {
        if (item.type !== "build") continue;
        const sentence = getSentence(item.sentenceId)!;
        const mainTexts = contentTokens(sentence).map((token) => token.text);
        for (const extra of distractorTiles(item.extras, mainTexts, sentence.acceptedAnswers ?? [])) {
          // A look-alike inside a main-answer tile (你 next to 你们) is fine: it can't stand in for it.
          assert.ok(!sentence.tokens.some((token) => token.text === extra), `${sentence.id}: distractor ${extra} is a tile`);
          for (const answer of sentence.acceptedAnswers ?? []) {
            assert.ok(!answer.includes(extra), `${sentence.id}: distractor ${extra} is in the answer ${answer}`);
          }
        }
      }
    }
  }
});

test("placement questions and their options use only the current and earlier units", () => {
  for (const track of allTracks()) {
    const units = track.levels.flatMap(({ units }) => units);
    const known = new Set<string>();
    for (const [index, unit] of units.entries()) {
      for (const lesson of unit.lessons) for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) known.add(id);
      for (const question of placementQuestions(unit, units.slice(0, index))) {
        for (const id of [question.itemId, ...question.options]) assert.ok(known.has(id), `${unit.id} placement uses ${id} before introduction`);
      }
    }
  }
});
