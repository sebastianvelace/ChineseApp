import { segment, vocabulary } from "./linguistic.mjs";

export function unitsByTrack(curriculum) {
  return new Map(curriculum.tracks.map(({ id, levels }) => [id, levels.flatMap(({ units }) => units)]));
}

/** Known ids after each lesson and unit, with the first teaching location in each track. */
export function knownByNode(curriculum) {
  const afterLesson = new Map();
  const afterUnit = new Map();
  const teaching = new Map();
  for (const [track, units] of unitsByTrack(curriculum)) {
    const known = new Set();
    const first = new Map();
    teaching.set(track, first);
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) {
          known.add(id);
          if (!first.has(id)) first.set(id, lesson.id);
        }
        afterLesson.set(lesson.id, new Set(known));
      }
      afterUnit.set(unit.id, new Set(known));
    }
  }
  return { afterLesson, afterUnit, teaching };
}

const tokenId = (token) => token.wordId ?? token.supportId;
const wordTokens = (tokens, names) => tokens.filter(({ kind, text }) => !["punct", "digits"].includes(kind) && !names.has(text));

export function knownWordViolations({
  curriculum, sentences, dialogues, readings, names, words, points = [], situations = [], maxGlossed = 0.02,
}) {
  const { afterLesson, afterUnit, teaching } = knownByNode(curriculum);
  const tracks = unitsByTrack(curriculum);
  const trackByUnit = new Map([...tracks].flatMap(([track, units]) => units.map(({ id }) => [id, track])));
  const unitById = new Map([...tracks.values()].flat().map((unit) => [unit.id, unit]));
  const pointById = new Map(points.map((row) => [row.id, row]));
  const sentenceById = new Map(sentences.map((row) => [row.id, row]));
  const dialogueById = new Map(dialogues.map((row) => [row.id, row]));
  const exempt = new Set(names);
  const dict = { ...vocabulary(words), names: exempt };
  const legacy = { ...vocabulary(words.filter((word) => word.legacyIds.length)), names: exempt };
  const out = [];
  const report = (where, id, text, track) => {
    const taughtIn = teaching.get(track)?.get(id);
    out.push({ where, id, text, taughtIn });
  };

  const check = (row, known, where, track) => {
    if (!row?.tokens?.length) {
      report(where, "(tokens)", "(missing tokens)", track);
      return;
    }
    for (const token of wordTokens(row.tokens, exempt)) {
      if (!known.has(tokenId(token))) report(where, tokenId(token), token.text, track);
    }
    for (const answer of row.acceptedAnswers ?? []) {
      const entries = row.level?.endsWith("-2025") ? dict : legacy;
      const alternatives = [segment(answer, entries), segment(answer, entries, true)]
        .map((parts) => parts.filter((part) => !/^[\p{P}\d]+$/u.test(part) && !exempt.has(part)));
      const missing = alternatives.map((parts) => parts.filter((part) => !dict.bySpelling.get(part)?.some(({ id }) => known.has(id))));
      const shortest = missing[0].length <= missing[1].length ? missing[0] : missing[1];
      for (const part of shortest) report(`${where} accepted answer`, dict.bySpelling.get(part)?.[0]?.id, part, track);
    }
  };

  for (const [track, units] of tracks) {
    for (const unit of units) {
      const path = `levels/${unit.levelId}`;
      for (const lesson of unit.lessons) {
        const known = afterLesson.get(lesson.id);
        for (const id of lesson.sentenceIds) check(sentenceById.get(id), known, `${path}/sentences.json ${lesson.id} sentence ${id}`, track);
        for (const pointId of [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])]) {
          const point = pointById.get(pointId);
          for (const id of point?.examples ?? []) check(sentenceById.get(id), known, `grammar/points.json ${point.id} in ${lesson.id} example ${id}`, track);
          for (const exercise of point?.exercises ?? []) {
            for (const option of exercise.options ?? []) {
              if (!dict.bySpelling.get(option)?.some(({ id }) => known.has(id))) {
                report(`grammar/points.json ${point.id} in ${lesson.id} option`, dict.bySpelling.get(option)?.[0]?.id, option, track);
              }
            }
          }
        }
      }
      const known = afterUnit.get(unit.id);
      for (const id of unit.review.sentenceIds) check(sentenceById.get(id), known, `${path}/sentences.json ${unit.review.id} sentence ${id}`, track);
      for (const row of dialogueById.get(unit.review.dialogueId)?.lines ?? []) {
        check(row, known, `${path}/dialogues.json ${unit.review.id} line ${row.id}`, track);
      }
    }
  }

  for (const reading of readings) {
    const tokens = wordTokens(reading.sentences.flatMap((row) => row.tokens), exempt);
    for (const unitId of reading.unitIds) {
      const where = `levels/${reading.level}/readings.json ${reading.id} after ${unitId}`;
      const known = afterUnit.get(unitId);
      const track = trackByUnit.get(unitId);
      if (!known) {
        report(where, unitId, "(unknown unit)", track);
        continue;
      }
      if (reading.question) {
        check(reading.question.prompt, known, `${where} question`, track);
        for (const option of reading.question.choices) check(option, known, `${where} answer option`, track);
      }
      const unknown = tokens.filter((token) => !known.has(tokenId(token)));
      for (const token of unknown) {
        const gloss = reading.glosses?.[token.text];
        if (!gloss?.en?.trim() || !gloss?.es?.trim()) report(where, tokenId(token), token.text, track);
      }
      if (unknown.length > tokens.length * maxGlossed) {
        report(where, "(glossed share)", `${unknown.length}/${tokens.length} words are new`, track);
      }
    }
  }

  for (const situation of situations) {
    if (!situation.unitIds?.length) {
      report(`situations.json ${situation.id}`, "(units)", "(no teaching node)");
      continue;
    }
    for (const unitId of situation.unitIds) {
      const unit = unitById.get(unitId);
      if (!unit) {
        report(`situations.json ${situation.id}`, unitId, "(unknown unit)");
        continue;
      }
      for (const [index, turn] of situation.turns.entries()) {
        const where = `situations.json ${situation.id} turn ${index + 1} at ${unit.id}`;
        check(turn.line, afterUnit.get(unit.id), `${where} prompt`, trackByUnit.get(unitId));
        for (const option of turn.options) check(option, afterUnit.get(unit.id), `${where} option`, trackByUnit.get(unitId));
      }
    }
  }
  return out;
}
