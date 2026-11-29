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
      for (const id of lesson.sentenceIds) requireRef(sentenceById, id, lesson.id);
    }
    for (const id of unit.review.sentenceIds) requireRef(sentenceById, id, unit.review.id);
    requireRef(dialogueById, unit.review.dialogueId, unit.review.id);
  }
  for (const dialogue of dialogues) requireRef(unitById, dialogue.unitId, dialogue.id);
  for (const reading of readings) for (const id of reading.unitIds) requireRef(unitById, id, reading.id);
  for (const point of points) {
    for (const id of point.examples ?? []) requireRef(sentenceById, id, point.id);
    for (const id of point.contrastWith ?? []) requireRef(pointById, id, point.id);
    for (const id of Object.values(point.taughtIn ?? {})) requireRef(lessonById, id, point.id);
  }
  return errors;
}
