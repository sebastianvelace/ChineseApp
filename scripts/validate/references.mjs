import { walk } from "../content-model.mjs";

export function referenceProblems({ files, curriculum, words, characters, points, sentences, dialogues, readings }) {
  const errors = [];
  const wordById = new Map(words.map((word) => [word.id, word]));
  const unitById = new Map(curriculum.tracks.flatMap((track) => track.levels.flatMap((level) => level.units)).map((unit) => [unit.id, unit]));
  const lessonById = new Map([...unitById.values()].flatMap((unit) => unit.lessons).map((lesson) => [lesson.id, lesson]));
  const sentenceById = new Map(sentences.map((sentence) => [sentence.id, sentence]));
  const dialogueById = new Map(dialogues.map((dialogue) => [dialogue.id, dialogue]));
  const pointById = new Map(points.map((point) => [point.id, point]));
  const radicalIds = new Set(files["radicals.json"].radicals.map(({ id }) => id));
  const glyphs = new Map(characters.map((char) => [char.hanzi, char]));
  const audio = new Set(Object.keys(files["audio-manifest.json"]));
  const requireRef = (map, id, where) => {
    if (!map.has(id)) errors.push(`${where} references missing id ${id}`);
  };

  for (const [name, file] of Object.entries(files)) {
    walk(file, name, (node, path) => {
      if (!path.endsWith(".why") && ("en" in node || "es" in node)) {
        const translated = (value) => typeof value === "string" && !!value.trim();
        const valid = (value) => Array.isArray(value) ? value.length > 0 && value.every(translated) : translated(value);
        if (!valid(node.en) || !valid(node.es)) {
          errors.push(`${path} needs non-empty en and es`);
        }
      }
      if (node.audio !== undefined && node.audio !== null) {
        for (const speed of ["normal", "slow"]) requireRef(audio, node.audio?.[speed], `${path}.audio.${speed}`);
      }
      for (const token of node.tokens ?? []) {
        if (token.kind === "punct" || (token.kind === "digits" && /^\d+$/.test(token.text))) continue;
        const id = token.wordId ?? token.supportId;
        const word = wordById.get(id);
        if (!word) errors.push(`${path} token ${token.text} references missing id ${id}`);
        else if (word.kind !== (token.kind === "word" ? "hsk" : token.kind)) errors.push(`${path} has the wrong kind for ${id}`);
        else if (token.text !== word.hanzi && token.variantOf !== word.hanzi) errors.push(`${path} has a spelling mismatch for ${id}`);
      }
      for (const id of node.grammarIds ?? []) requireRef(pointById, id, path);
    });
  }

  for (const word of words) {
    if (word.tags.hsk2025VariantOf) requireRef(wordById, word.tags.hsk2025VariantOf, word.id);
    if (word.teachSentenceId) requireRef(sentenceById, word.teachSentenceId, word.id);
  }
  for (const char of characters) {
    if (char.radicalId) requireRef(radicalIds, char.radicalId, char.id);
  }
  for (const unit of unitById.values()) {
    if (unit.requiresUnitId) requireRef(unitById, unit.requiresUnitId, unit.id);
    for (const lesson of unit.lessons) {
      const ids = [...lesson.targetWordIds, ...lesson.supportTargetIds];
      if (new Set(ids).size !== ids.length) errors.push(`${lesson.id} introduces duplicate words`);
      for (const id of ids) requireRef(wordById, id, lesson.id);
      for (const id of [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])]) if (id) requireRef(pointById, id, lesson.id);
      for (const id of lesson.sentenceIds) requireRef(sentenceById, id, lesson.id);
      if (new Set(lesson.writing ?? []).size !== (lesson.writing ?? []).length) errors.push(`${lesson.id} repeats a writing glyph`);
      for (const char of lesson.writing ?? []) {
        if (!glyphs.get(char)?.strokeData) errors.push(`${lesson.id} uses writing glyph ${char} without stroke data`);
      }
    }
    for (const id of unit.review.sentenceIds) requireRef(sentenceById, id, unit.review.id);
    requireRef(dialogueById, unit.review.dialogueId, unit.review.id);
  }
  for (const dialogue of dialogues) requireRef(unitById, dialogue.unitId, dialogue.id);
  for (const reading of readings) {
    for (const id of reading.unitIds) requireRef(unitById, id, reading.id);
    const question = reading.question;
    if (question && (new Set(question.choices.map(({ hanzi }) => hanzi)).size !== 3 || !question.choices[question.answer])) {
      errors.push(`${reading.id} has an invalid comprehension check`);
    }
  }
  for (const point of points) {
    for (const id of point.examples ?? []) requireRef(sentenceById, id, point.id);
    for (const id of point.contrastWith ?? []) requireRef(pointById, id, point.id);
    for (const pair of point.aspectPairs ?? []) {
      requireRef(sentenceById, pair.completed, point.id);
      requireRef(sentenceById, pair.change, point.id);
    }
    for (const id of Object.values(point.taughtIn ?? {})) {
      const taught = lessonById.get(id);
      if (taught?.grammarPointId !== point.id && !taught?.extraGrammarPointIds?.includes(point.id)) errors.push(`${point.id} is not assigned in ${id}`);
    }
    for (const exercise of point.exercises ?? []) {
      const sentence = sentenceById.get(exercise.sentenceId);
      if (!sentence || !point.examples?.includes(exercise.sentenceId)) {
        errors.push(`${point.id} exercise requires a linked example`);
      } else if (exercise.type === "cloze") {
        const token = sentence.tokens.filter(({ kind }) => kind !== "punct")[exercise.blankAt];
        if (!token || !exercise.options.includes(token.text) || new Set(exercise.options).size !== exercise.options.length) {
          errors.push(`${point.id} has an invalid cloze exercise for ${sentence.id}`);
        }
      } else if (exercise.type === "choose") {
        const tokens = sentence.tokens.filter(({ kind }) => kind !== "punct");
        const choices = new Set([tokens.map(({ text }) => text).join("")]);
        if (!exercise.wrongOrders?.length) errors.push(`${point.id} requires a sentence distractor`);
        for (const order of exercise.wrongOrders ?? []) {
          const text = order.map((index) => tokens[index]?.text).join("");
          if (order.length !== tokens.length || new Set(order).size !== tokens.length || order.some((index) => !Number.isInteger(index) || !tokens[index]) || choices.has(text)) {
            errors.push(`${point.id} has an invalid sentence distractor for ${sentence.id}`);
          }
          choices.add(text);
        }
      } else if (exercise.type !== "order" || sentence.tokens.filter(({ kind }) => kind !== "punct").length < 2) {
        errors.push(`${point.id} requires at least two tiles for the order exercise`);
      }
    }
  }
  return errors;
}
