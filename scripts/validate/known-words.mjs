/**
 * i+1 check: every sentence a learner meets at a point of a track uses only words
 * taught by then in that track. Proper names listed in names.json are exempt.
 */

/** Units of each track in course order. */
export function unitsByTrack(curriculum) {
  const byTrack = new Map();
  for (const track of curriculum.tracks ?? []) {
    byTrack.set(track.id, (track.levels ?? []).flatMap((level) => level.units ?? []));
  }
  return byTrack;
}

/** Known ids after each lesson and after each unit, per track. */
export function knownByNode(curriculum) {
  const afterLesson = new Map();
  const afterUnit = new Map();
  for (const units of unitsByTrack(curriculum).values()) {
    const known = new Set();
    for (const unit of units) {
      for (const lesson of unit.lessons ?? []) {
        for (const id of [...(lesson.targetWordIds ?? []), ...(lesson.supportTargetIds ?? [])]) known.add(id);
        afterLesson.set(lesson.id, new Set(known));
      }
      afterUnit.set(unit.id, new Set(known));
    }
  }
  return { afterLesson, afterUnit };
}

function tokenId(token) {
  return token.wordId ?? token.supportId ?? null;
}

/**
 * Violations as `{ where, id, text }`. `names` holds exempt hanzi; `glosses` maps a
 * reading id to hanzi it glosses for the reader (allowed up to `maxGlossed` of its word tokens).
 */
export function knownWordViolations({ curriculum, sentences, dialogues, readings, names, maxGlossed = 0.02 }) {
  const { afterLesson, afterUnit } = knownByNode(curriculum);
  const sentenceById = new Map(sentences.map((row) => [row.id, row]));
  const dialogueById = new Map(dialogues.map((row) => [row.id, row]));
  const exempt = new Set(names);
  const out = [];

  const check = (tokens, known, where) => {
    for (const token of tokens ?? []) {
      const id = tokenId(token);
      if (!id || known.has(id) || exempt.has(token.text)) continue;
      out.push({ where, id, text: token.text });
    }
  };

  for (const units of unitsByTrack(curriculum).values()) {
    for (const unit of units) {
      for (const lesson of unit.lessons ?? []) {
        const known = afterLesson.get(lesson.id);
        for (const id of lesson.sentenceIds ?? []) check(sentenceById.get(id)?.tokens, known, `${lesson.id} sentence ${id}`);
      }
      const known = afterUnit.get(unit.id);
      for (const id of unit.review?.sentenceIds ?? []) check(sentenceById.get(id)?.tokens, known, `${unit.review.id} sentence ${id}`);
      for (const line of dialogueById.get(unit.review?.dialogueId)?.lines ?? []) check(line.tokens, known, `${unit.review.id} dialogue ${line.id}`);
    }
  }

  for (const reading of readings) {
    const glossed = new Set(reading.glosses ? Object.keys(reading.glosses) : []);
    const tokens = (reading.sentences ?? []).flatMap((row) => row.tokens ?? []);
    const wordTokens = tokens.filter((token) => tokenId(token)).length;
    for (const unitId of reading.unitIds ?? []) {
      const known = afterUnit.get(unitId);
      if (!known) {
        out.push({ where: `${reading.id} unit ${unitId}`, id: unitId, text: "(unknown unit)" });
        continue;
      }
      const unknown = tokens.filter((token) => tokenId(token) && !known.has(tokenId(token)) && !exempt.has(token.text));
      const unglossed = unknown.filter((token) => !glossed.has(token.text));
      for (const token of unglossed) out.push({ where: `${reading.id} after ${unitId}`, id: tokenId(token), text: token.text });
      if (unknown.length > wordTokens * maxGlossed) {
        out.push({ where: `${reading.id} after ${unitId}`, id: "(glossed share)", text: `${unknown.length}/${wordTokens} words are new` });
      }
    }
  }
  return out;
}
