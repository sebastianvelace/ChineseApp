import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/** Sentences a learner meets: lessons, reviews, grammar examples and dialogue lines of the active tracks. */
export function activeSentences(model) {
  const byId = new Map(model.sentences.map((sentence) => [sentence.id, sentence]));
  const active = new Map();
  const add = (sentence) => {
    if (sentence?.hanzi && sentence.translation && !active.has(sentence.id)) active.set(sentence.id, sentence);
  };
  for (const track of model.curriculum.tracks) {
    if (track.id.endsWith("-archive")) continue;
    for (const level of track.levels) {
      for (const unit of level.units) {
        for (const lesson of unit.lessons) lesson.sentenceIds.forEach((id) => add(byId.get(id)));
        unit.review.sentenceIds.forEach((id) => add(byId.get(id)));
      }
    }
  }
  for (const point of model.points) (point.examples ?? []).forEach((id) => add(byId.get(id)));
  const activeUnits = new Set(model.curriculum.tracks.filter((track) => !track.id.endsWith("-archive")).flatMap((track) => track.levels.flatMap((level) => level.units.map((unit) => unit.id))));
  for (const dialogue of model.dialogues.filter((row) => activeUnits.has(row.unitId))) dialogue.lines.forEach((line, index) => add({ ...line, id: line.id ?? `${dialogue.id}#${index + 1}` }));
  return [...active.values()];
}

const WANTS = /\bquier(?:o|es|e|en)\b|\bqueremos\b|\bquerer\b/i;
const POLITE = /\busted\b|trato respetuoso|\bPregúntele\b/i;
const answers = (sentence) => [sentence.hanzi, ...(sentence.acceptedAnswers ?? [])];

/** Translation rules that need no assembly. */
export function translationProblems(sentences) {
  const problems = [];
  const byHanzi = new Map();
  for (const sentence of sentences) {
    const es = sentence.translation.es;
    if (WANTS.test(es) && !answers(sentence).some((text) => /[想要]/.test(text))) {
      problems.push(`${sentence.id} says "querer" in Spanish but the Chinese has no 想 or 要: ${sentence.hanzi} / ${es}`);
    }
    if (POLITE.test(es) && !answers(sentence).some((text) => text.includes("您"))) {
      problems.push(`${sentence.id} addresses someone as usted but the Chinese has no 您: ${sentence.hanzi} / ${es}`);
    }
    byHanzi.set(sentence.hanzi, [...(byHanzi.get(sentence.hanzi) ?? []), sentence]);
  }
  for (const [hanzi, rows] of byHanzi) {
    const translations = new Set(rows.map((row) => row.translation.es.trim()));
    if (translations.size > 1) problems.push(`${hanzi} appears with different translations: ${[...translations].join(" | ")} (${rows.map((row) => row.id).join(", ")})`);
  }
  return problems;
}

/** Tile rules for "build the sentence": distractors never form an answer, and every accepted answer can be built. */
export function tileProblems(model) {
  const { assembleLesson, assembleReview, assembleUnitTest, alternativeTiles, distractorTiles, segmentIntoTiles } = require("../../lib/assemble.ts");
  const { contentTokens, getSentence } = require("../../lib/content.ts");
  const problems = [];
  const seen = new Set();
  for (const track of model.curriculum.tracks) {
    if (track.id.endsWith("-archive")) continue;
    for (const level of track.levels) {
      for (const unit of level.units) {
        const items = [...unit.lessons.flatMap((lesson) => assembleLesson(lesson.id, [])), ...assembleReview(unit, unit.review), ...assembleUnitTest(unit)];
        for (const item of items) {
          if (item.type !== "build" || seen.has(`${item.sentenceId}:${item.extras.join()}`)) continue;
          seen.add(`${item.sentenceId}:${item.extras.join()}`);
          const sentence = getSentence(item.sentenceId);
          const main = contentTokens(sentence).map((token) => token.text);
          const accepted = sentence.acceptedAnswers ?? [];
          for (const extra of distractorTiles(item.extras, main, accepted)) {
            if (main.includes(extra)) problems.push(`${sentence.id}: distractor ${extra} is a tile of the answer`);
            for (const answer of accepted) if (answer.includes(extra)) problems.push(`${sentence.id}: distractor ${extra} is part of the accepted answer ${answer}`);
          }
          const bank = [...main, ...item.extras];
          for (const answer of accepted) {
            const need = new Map();
            for (const tile of segmentIntoTiles(answer, bank)) need.set(tile, (need.get(tile) ?? 0) + 1);
            const have = new Map();
            for (const tile of bank) have.set(tile, (have.get(tile) ?? 0) + 1);
            for (const [tile, count] of need) if ((have.get(tile) ?? 0) < count) problems.push(`${sentence.id}: the tiles cannot build the accepted answer ${answer}`);
          }
          void alternativeTiles;
        }
      }
    }
  }
  return problems;
}

export function sentenceProblems(model) {
  return [...translationProblems(activeSentences(model)), ...tileProblems(model)];
}
