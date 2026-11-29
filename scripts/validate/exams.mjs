const sections = [
  "listen-image", "listen-text", "listen-dialogue", "listen-question",
  "read-image", "read-reply", "read-gap", "read-question",
];
const shared = new Set(["listen-dialogue", "read-image", "read-reply", "read-gap"]);

export function examProblems({ files, curriculum, words, names }) {
  const exams = files["exams/hsk1-mocks.json"]?.exams;
  if (!exams) return [];
  const errors = [];
  const vocabulary = new Set(words.map(({ id }) => id));
  const knownNames = new Set(names);
  const course = curriculum.tracks.find(({ id }) => id === "hsk")?.levels.find((level) => level.hskLevel === 1);
  const taught = new Set(course?.units.flatMap(({ lessons }) => lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds])));
  const seenCues = new Set();
  if (exams.length !== 2) errors.push("HSK 1 requires two complete mocks");
  for (const exam of exams) {
    if (JSON.stringify(exam.sections.map(({ type }) => type)) !== JSON.stringify(sections)) {
      errors.push(`${exam.id} needs eight HSK 1 sections in order`);
    }
    for (const section of exam.sections) {
      const where = `${exam.id} ${section.type}`;
      const reusable = shared.has(section.type);
      if (section.items.length !== 5 || (reusable && section.pool?.length !== 6)) errors.push(`${where} has the wrong question or option count`);
      const assigned = new Set();
      for (const item of section.items) {
        const options = item.choices ?? section.pool ?? [];
        const cue = item.transcript ?? item.prompt;
        if (!cue?.tokens?.length || seenCues.has(cue.hanzi) || !!item.transcript !== section.type.startsWith("listen-")) {
          errors.push(`${where} has a missing or reused cue`);
        } else {
          seenCues.add(cue.hanzi);
        }
        if (options.length !== (reusable ? 6 : 3) || !Number.isInteger(item.answer) || !options[item.answer]) errors.push(`${where} has invalid answer choices`);
        if (reusable && assigned.has(item.answer)) errors.push(`${where} reuses a correct choice`);
        assigned.add(item.answer);
        if (section.type === "read-gap") {
          const token = cue?.tokens?.filter(({ kind }) => kind !== "punct")[item.blankAt];
          if (token?.text !== options[item.answer]?.hanzi) errors.push(`${where} has an invalid gap`);
        }
        if (section.type === "read-question" && !item.question?.tokens?.length) errors.push(`${where} requires a question`);
        for (const id of item.wordIds ?? []) if (!vocabulary.has(id)) errors.push(`${where} uses an invalid word tag ${id}`);
        for (const text of [cue, item.question, ...options]) {
          for (const token of text?.tokens ?? []) {
            if (["punct", "digits"].includes(token.kind) || knownNames.has(token.text)) continue;
            if (!taught.has(token.wordId ?? token.supportId)) errors.push(`${where} uses ${token.text} outside HSK 1`);
          }
        }
      }
    }
  }
  return errors;
}
