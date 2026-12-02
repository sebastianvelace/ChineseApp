const hsk1Sections = [
  "listen-image", "listen-text", "listen-dialogue", "listen-question",
  "read-image", "read-reply", "read-gap", "read-question",
];
const hsk1Shared = new Set(["listen-dialogue", "read-image", "read-reply", "read-gap"]);

const hsk2Counts = [
  ["listen-image", 5],
  ["listen-text", 5],
  ["listen-dialogue", 8],
  ["listen-question", 7],
  ["read-image", 5],
  ["read-reply", 6],
  ["read-gap", 7],
  ["read-question", 7],
  ["write-gap", 5],
  ["write-word", 5],
];

const hsk3Counts = [
  ["listen-image", 6],
  ["listen-text", 6],
  ["listen-dialogue", 10],
  ["listen-question", 8],
  ["read-image", 6],
  ["read-reply", 8],
  ["read-gap", 8],
  ["read-question", 8],
  ["write-gap", 5],
  ["write-word", 5],
];

function validateUpperMocks(exams, { level, counts, taught, vocabulary, glyphs, knownNames, errors }) {
  const seenCues = new Set();
  const seenWriting = new Set();
  const expectedSections = counts.map(([type]) => type);
  if (exams.length !== 3) errors.push(`HSK ${level} requires three complete mocks`);
  for (const exam of exams) {
    if (exam.hskLevel !== level) errors.push(`${exam.id} must declare hskLevel: ${level}`);
    if (JSON.stringify(exam.sections.map(({ type }) => type)) !== JSON.stringify(expectedSections)) {
      errors.push(`${exam.id} needs ten HSK ${level} sections in order`);
    }
    for (const [index, section] of exam.sections.entries()) {
      const where = `${exam.id} ${section.type}`;
      const expectedCount = counts[index]?.[1];
      if (section.items.length !== expectedCount) errors.push(`${where} expects ${expectedCount} items, got ${section.items.length}`);
      for (const item of section.items) {
        if (!item.wordIds?.length) errors.push(`${where} requires non-empty wordIds`);
        for (const id of item.wordIds ?? []) if (!vocabulary.has(id)) errors.push(`${where} uses an invalid word tag ${id}`);
        if (!Array.isArray(item.grammarIds)) errors.push(`${where} requires grammarIds array`);
        if (![1, 2, 3].includes(item.difficulty)) errors.push(`${where} requires difficulty 1..3`);

        if (section.type.startsWith("write-")) {
          if (!item.targetChar || [...item.targetChar].length !== 1 || !glyphs.get(item.targetChar)?.strokeData) {
            errors.push(`${where} needs a single targetChar with strokeData, got ${item.targetChar}`);
          }
          if (!item.charPinyin?.trim()) errors.push(`${where} requires non-empty charPinyin`);
          const writeKey = `${section.type}:${item.targetChar}:${item.prompt?.hanzi ?? item.wordIds?.[0] ?? ""}`;
          if (seenWriting.has(writeKey)) errors.push(`${where} duplicates writing cue ${writeKey}`);
          seenWriting.add(writeKey);
          if (section.type === "write-gap") {
            const token = item.prompt?.tokens?.filter(({ kind }) => kind !== "punct")[item.blankAt];
            const char = token ? [...token.text][item.charIndex ?? -1] : undefined;
            if (!item.prompt?.tokens?.length || char !== item.targetChar) errors.push(`${where} has invalid write-gap char position for ${item.targetChar}`);
          } else if (!item.meaning?.en?.trim() || !item.meaning?.es?.trim()) {
            errors.push(`${where} write-word requires bilingual meaning`);
          }
          checkTokens([item.prompt, item.question], knownNames, taught, where, errors);
        } else {
          const options = item.choices ?? [];
          const cue = item.transcript ?? item.prompt;
          if (!cue?.tokens?.length || seenCues.has(cue.hanzi) || !!item.transcript !== section.type.startsWith("listen-")) {
            errors.push(`${where} has a missing or reused cue`);
          } else {
            seenCues.add(cue.hanzi);
          }
          if (options.length !== 3 || !Number.isInteger(item.answer) || !options[item.answer]) {
            errors.push(`${where} requires 3 choices and a valid answer index`);
          }
          if (section.type === "read-gap") {
            const token = cue?.tokens?.filter(({ kind }) => kind !== "punct")[item.blankAt];
            if (token?.text !== options[item.answer]?.hanzi) errors.push(`${where} has an invalid gap`);
          }
          if (section.type === "read-question" && !item.question?.tokens?.length) errors.push(`${where} requires a question`);
          checkTokens([cue, item.question, ...options], knownNames, taught, where, errors);
        }
      }
    }
  }
}

function checkTokens(texts, knownNames, taught, where, errors) {
  for (const text of texts) {
    for (const token of text?.tokens ?? []) {
      if (["punct", "digits"].includes(token.kind) || knownNames.has(token.text)) continue;
      if (!taught.has(token.wordId ?? token.supportId)) errors.push(`${where} uses ${token.text} outside allowed HSK level`);
    }
  }
}

export function examProblems({ files, curriculum, words, characters = [], names }) {
  const errors = [];
  const vocabulary = new Set(words.map(({ id }) => id));
  const knownNames = new Set(names);
  const glyphs = new Map(characters.map((char) => [char.hanzi, char]));
  const hskLevels = curriculum.tracks.find(({ id }) => id === "hsk")?.levels ?? [];
  const taughtThrough = (maxLevel) => new Set(
    hskLevels.filter((level) => (level.hskLevel ?? 1) <= maxLevel)
      .flatMap((level) => level.units.flatMap(({ lessons }) => lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds]))),
  );

  const hsk1 = files["exams/hsk1-mocks.json"]?.exams;
  if (hsk1) {
    const taught1 = taughtThrough(1);
    const seenCues = new Set();
    if (hsk1.length !== 2) errors.push("HSK 1 requires two complete mocks");
    for (const exam of hsk1) {
      if (JSON.stringify(exam.sections.map(({ type }) => type)) !== JSON.stringify(hsk1Sections)) {
        errors.push(`${exam.id} needs eight HSK 1 sections in order`);
      }
      for (const section of exam.sections) {
        const where = `${exam.id} ${section.type}`;
        const reusable = hsk1Shared.has(section.type);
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
          checkTokens([cue, item.question, ...options], knownNames, taught1, where, errors);
        }
      }
    }
  }

  const hsk2 = files["exams/hsk2-mocks.json"]?.exams;
  if (hsk2) {
    validateUpperMocks(hsk2, { level: 2, counts: hsk2Counts, taught: taughtThrough(2), vocabulary, glyphs, knownNames, errors });
  }

  const hsk3 = files["exams/hsk3-mocks.json"]?.exams;
  if (hsk3) {
    validateUpperMocks(hsk3, { level: 3, counts: hsk3Counts, taught: taughtThrough(3), vocabulary, glyphs, knownNames, errors });
  }

  const oral3 = files["exams/hsk3-oral.json"]?.exams;
  if (oral3) {
    const taught3 = taughtThrough(3);
    for (const exam of oral3) {
      if (exam.hskLevel !== 3) errors.push(`${exam.id} oral must declare hskLevel: 3`);
      if (exam.items.length !== 15) errors.push(`${exam.id} oral expects 15 items, got ${exam.items.length}`);
      const partCounts = { repeat: 0, describe: 0, respond: 0 };
      for (const item of exam.items) {
        partCounts[item.part] = (partCounts[item.part] ?? 0) + 1;
        if (!item.wordIds?.length) errors.push(`${exam.id}.${item.id} requires non-empty wordIds`);
        for (const id of item.wordIds ?? []) if (!vocabulary.has(id)) errors.push(`${exam.id}.${item.id} uses invalid word ${id}`);
        checkTokens([item.transcript, item.question, item.model], knownNames, taught3, `${exam.id}.${item.id}`, errors);
      }
      if (partCounts.repeat !== 8 || partCounts.describe !== 5 || partCounts.respond !== 2) {
        errors.push(`${exam.id} expects 8 repeat, 5 describe, 2 respond items`);
      }
    }
  }
  return errors;
}
