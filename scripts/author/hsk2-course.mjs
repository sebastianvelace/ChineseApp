/**
 * Builds the HSK 2 course files from hsk2-units.mjs: tokens, pinyin, ids, curriculum and the
 * grammar-point entries. Run: node --import tsx scripts/author/hsk2-course.mjs
 * It prints every word it cannot resolve instead of guessing.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as first from "./hsk2-units.mjs";
import * as second from "./hsk2-units-b.mjs";
import * as third from "./hsk2-units-c.mjs";
import * as fourth from "./hsk2-units-d.mjs";

const units = [...first.units, ...second.units, ...third.units, ...fourth.units];
const points = { ...first.points, ...second.points, ...third.points, ...fourth.points };
import { vocabularyThrough, segment, tokenPinyin, sentencePinyin } from "../validate/linguistic.mjs";

const LEVEL = "hsk2-2025";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const raw = read("content/lexicon/words.json");
const words = Array.isArray(raw) ? raw : raw.words;

/** Support words the course needs that the lexicon lacks (a character the syllabus lists with no HSK 2 word). */
let addedSupport = false;
for (const [hanzi, spec] of Object.entries(second.supportWords ?? {}).concat(Object.entries(fourth.supportWords ?? {}))) {
  if (words.some((word) => word.hanzi === hanzi)) continue;
  const { numbered, pinyin, es, en } = spec;
  words.push({
    id: `w-${hanzi}-${numbered}`, legacyIds: [], kind: "support", hanzi, trad: hanzi, pinyin, pinyinNumbered: numbered, pinyinSpoken: pinyin,
    syllables: [{ hanzi, numbered, pinyin, tone: Number(numbered.slice(-1)), erhua: false }], pos: ["support"], gloss: { es, en },
    tags: {}, measureWords: [], srs: true, audio: null, review: "pending", theme: "general",
  });
  addedSupport = true;
}
if (addedSupport) writeFileSync("content/lexicon/words.json", `${JSON.stringify(Array.isArray(raw) ? words : { ...raw, words }, null, 2)}\n`);
const lexicon = vocabularyThrough(words, 2);
const THEMES = [["body", "home", "city", "general"], ["sport", "emotion", "general"], ["city", "general"], ["travel", "city", "plans", "general"]];
const pad = (n) => String(n).padStart(2, "0");

/** Words taught so far in this course, by spelling: unit lessons win over older entries. */
const taught = new Map();
const unknown = [];

function taughtEntry(spec) {
  const [hanzi, nth] = spec.split("#");
  const entries = (lexicon.bySpelling.get(hanzi) ?? []).filter((word) => word.tags?.hsk2025Level === 2);
  if (hanzi === "过") return entries.find((word) => word.pinyinNumbered === "guo5");
  return entries[(Number(nth ?? 1)) - 1];
}

function choose(text) {
  const entries = lexicon.bySpelling.get(text) ?? [];
  return taught.get(text) ?? entries[0];
}

function tokensFor(hanzi, where) {
  const parts = segment(hanzi, lexicon);
  return parts.map((text) => {
    if (/^[\p{P}\p{Z}]+$/u.test(text)) return { kind: "punct", text };
    const word = choose(text);
    if (!word) {
      unknown.push(`${where}: ${text} in ${hanzi}`);
      return { kind: "word", text, wordId: `?${text}`, pinyin: "" };
    }
    const variant = text !== word.hanzi ? { variantOf: word.hanzi } : {};
    return word.kind === "support"
      ? { kind: "support", text, supportId: word.id, ...variant, pinyin: word.pinyin }
      : { kind: "word", text, wordId: word.id, ...variant, pinyin: word.pinyin };
  });
}

function mandarinText(hanzi, where) {
  const tokens = tokensFor(hanzi, where);
  if (tokens.some((token) => token.wordId?.startsWith("?"))) return { hanzi, tokens };
  const forms = tokenPinyin(tokens, lexicon);
  const withPinyin = tokens.map((token, index) => token.kind === "punct" ? token : { ...token, pinyin: forms[index] });
  return { hanzi, pinyin: sentencePinyin(tokens, forms), tokens: withPinyin };
}

function sentence(id, [hanzi, es, en]) {
  return { id, ...mandarinText(hanzi, id), level: LEVEL, translation: { en, es }, review: "pending" };
}

function readingQuestion(readId, spec) {
  if (!spec) return undefined;
  return {
    prompt: mandarinText(spec.prompt, `${readId} question`),
    choices: spec.choices.map((choice, index) => mandarinText(choice, `${readId} choice ${index + 1}`)),
    answer: spec.answer,
    review: "pending",
  };
}

const sentences = [];
const dialogues = [];
const readings = [];
const curriculumUnits = [];
const pointEntries = new Map();
const contentIndex = (row) => row.tokens.filter((token) => token.kind !== "punct");
let nextExtraReading = 12;

for (const unit of units) {
  const unitId = `h2-u${pad(unit.n)}`;
  const lessons = [];
  for (const [li, lesson] of unit.lessons.entries()) {
    const lessonId = `${unitId}-l${li + 1}`;
    const targets = lesson.words.split(" ").filter(Boolean).map((hanzi) => {
      const entry = taughtEntry(hanzi);
      if (!entry) unknown.push(`${lessonId}: no HSK 2 entry for ${hanzi}`);
      else if (!taught.has(entry.hanzi)) taught.set(entry.hanzi, entry);
      return entry;
    }).filter(Boolean);

    const supports = (lesson.support ?? "").split(" ").filter(Boolean).map((hanzi) => {
      const entry = (lexicon.bySpelling.get(hanzi) ?? []).find((word) => word.kind === "support");
      if (!entry) unknown.push(`${lessonId}: no support word ${hanzi}`);
      else taught.set(hanzi, entry);
      return entry;
    }).filter(Boolean);

    const sentenceIds = [];
    lesson.extra.forEach((row, index) => {
      const id = `${lessonId}-s${index + 1}`;
      sentences.push(sentence(id, row));
      sentenceIds.push(id);
    });

    const pointIds = [lesson.point, ...(lesson.morePoints ?? [])].filter(Boolean);
    const point = pointIds.length ? points[pointIds[0]] : undefined;
    for (const pointId of pointIds) {
      if (!points[pointId]) { unknown.push(`${lessonId}: point ${pointId} has no data`); continue; }
      const exampleIds = points[pointId].examples.map((row, index) => {
        const id = `${pointId}-example-${index + 1}`;
        sentences.push(sentence(id, row));
        return id;
      });
      pointEntries.set(pointId, { point: points[pointId], lessonId, exampleIds, targetIds: targets.map((word) => word.id) });
    }
    const note = point
      ? { id: `${lessonId}-use`, title: point.title, body: point.explanation, pattern: point.patterns[0] }
      : { id: `${lessonId}-use`, ...lesson.note };
    const writing = Array.isArray(lesson.writing) ? lesson.writing : (lesson.writing ?? "").split(" ").filter(Boolean);
    lessons.push({
      id: lessonId, kind: "lesson", order: li + 1, presentation: "standard", title: lesson.title,
      targetWordIds: targets.map((word) => word.id), supportTargetIds: supports.map((word) => word.id), grammar: note, sentenceIds,
      writing, estimatedMinutes: 5, ...(lesson.point ? { grammarPointId: lesson.point } : {}),
      ...(lesson.morePoints?.length ? { extraGrammarPointIds: lesson.morePoints } : {}),
    });
  }

  dialogues.push({
    id: `${unitId}-dialogue`, unitId,
    lines: unit.dialogue.map(([speaker, hanzi, es, en], index) => ({
      ...sentence(`${unitId}-dialogue-${index + 1}`, [hanzi, es, en]), speaker,
    })).map(({ id, hanzi, pinyin, tokens, translation, review, level, speaker }) => ({ hanzi, pinyin, tokens, translation, review, id, level, speaker })),
  });

  const unitReadings = unit.readings ?? (unit.reading ? [unit.reading] : []);
  let primarySentences = [];
  for (const [ri, spec] of unitReadings.entries()) {
    const readId = spec.id ?? (ri === 0 ? `read2-${pad(unit.n)}` : `read2-${pad(nextExtraReading++)}`);
    const readSentences = spec.sentences.map((row, index) => sentence(`${readId}-s${index + 1}`, row));
    if (ri === 0) primarySentences = readSentences;
    const question = readingQuestion(readId, spec.question);
    readings.push({
      id: readId,
      level: LEVEL,
      ...(spec.glosses ? { glosses: spec.glosses } : {}),
      ...(question ? { question } : {}),
      topic: spec.topic,
      unitIds: [unitId],
      emoji: spec.emoji,
      title: spec.title,
      summary: spec.summary,
      sentences: readSentences,
      review: "pending",
    });
  }

  curriculumUnits.push({
    id: unitId, slug: `topic-${19 + unit.n - 1}`, trackId: "hsk", levelId: LEVEL, order: 18 + unit.n,
    title: unit.title, icon: unit.icon, color: "blue", themes: unit.themes ?? THEMES[unit.n - 1],
    requiresUnitId: unit.n === 1 ? "h25-u18" : `h2-u${pad(unit.n - 1)}`,
    teacherTalk: { id: `${unitId}-tt`, kind: "teacherTalk", title: unit.talk.title, body: unit.talk.body, checks: [], estimatedMinutes: 2, review: "pending" },
    review: {
      id: `${unitId}-rv`, kind: "review", title: { en: "Review in context", es: "Repaso en contexto" },
      sentenceIds: primarySentences.map((row) => row.id), dialogueId: `${unitId}-dialogue`, estimatedMinutes: 5,
    },
    lessons,
  });
}

const POOL_ONE = ["很", "也", "都", "不", "在", "有", "太", "真", "的", "和"];
const POOL_TWO = ["现在", "今天", "明天", "喜欢", "学习"];

function exercisesFor(entry, sentenceById) {
  const exercises = [];
  entry.exampleIds.forEach((id, index) => {
    const row = sentenceById.get(id);
    const content = contentIndex(row);
    const blank = Array.isArray(entry.point.blank) ? entry.point.blank[index] : entry.point.blank;
    let at = content.findIndex((token) => token.text === blank);
    if (at < 0) at = content.findIndex((token) => entry.targetIds.includes(token.wordId ?? token.supportId));
    if (at < 0) { unknown.push(`${id}: no token to blank`); return; }
    const answer = content[at].text;
    const pool = [...new Set([...(entry.point.distract ?? []), ...([...answer].length === 1 ? POOL_ONE : POOL_TWO)])];
    const present = new Set(content.map((token) => token.text));
    const wrong = pool.filter((text) => text !== answer && !present.has(text)).slice(index, index + 2);
    const options = [...wrong]; options.splice(index % 3, 0, answer);
    exercises.push({ type: "cloze", sentenceId: id, blankAt: at, options });
  });
  exercises.push({ type: "order", sentenceId: entry.exampleIds[1] });
  return exercises;
}

const sentenceById = new Map(sentences.map((row) => [row.id, row]));
const grammar = read("content/grammar/points.json");
for (const [id, entry] of pointEntries) {
  const row = grammar.points.find((candidate) => candidate.id === id);
  if (!row) { unknown.push(`grammar point ${id} not found`); continue; }
  const { point } = entry;
  Object.assign(row, {
    title: point.title, explanation: point.explanation,
    commonErrors: point.errors, patterns: point.patterns, examples: entry.exampleIds,
    taughtIn: { hsk: entry.lessonId }, review: "pending", contrastWith: [],
    exercises: exercisesFor(entry, sentenceById),
  });
}

if (unknown.length) {
  console.error(`${unknown.length} problems:\n${unknown.join("\n")}`);
  if (process.argv.includes("--dry")) process.exit(1);
}

mkdirSync(`content/levels/${LEVEL}`, { recursive: true });
const write = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
write(`content/levels/${LEVEL}/curriculum.json`, {
  id: LEVEL, trackId: "hsk", hskLevel: 2, title: { en: "HSK 2 · 2025", es: "HSK 2 · 2025" }, wordCount: 204, units: curriculumUnits,
});
write(`content/levels/${LEVEL}/sentences.json`, { sentences });
write(`content/levels/${LEVEL}/dialogues.json`, { dialogues });
write(`content/levels/${LEVEL}/readings.json`, { readings });
write("content/grammar/points.json", grammar);
console.log(`units ${curriculumUnits.length}, sentences ${sentences.length}, points ${pointEntries.size}`);
