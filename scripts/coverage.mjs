import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentDirectory, loadContent } from "./content-model.mjs";

const root = new URL("../", import.meta.url);
const reference = (path) => readFileSync(new URL(`data/official/${path}`, root), "utf8").trim().split(/\r?\n/);
const overlap = (rows, known) => rows.filter((value) => known.has(value)).length;
const label = (count, total) => `${count}/${total} (${(100 * count / total).toFixed(1)}%)`;

function officialGrammar(level) {
  const rows = JSON.parse(readFileSync(new URL(`data/official/hsk2025/grammar-L${level}.json`, root), "utf8"));
  const points = new Map();
  let section;
  let bullet = 0;
  let rowIndex = 0;
  for (const line of reference(`hsk2025/grammar-L${level}.txt`)) {
    const heading = /^\s*(\d+(?:\.\d+)*)\.?\s/.exec(line);
    if (heading) {
      section = heading[1];
      bullet = 0;
    }
    if (!line.trimStart().startsWith("-")) continue;
    const text = line.trimStart().slice(1).trim();
    const row = rows[rowIndex++];
    if (text !== row?.["语法内容"]) throw new Error(`HSK ${level} grammar reference differs at row ${rowIndex}`);
    const officialText = text || row["细目"] || row["类别名称"] || row["类别"];
    points.set(`g25-${level}-${section}-${++bullet}`, { section, officialText });
  }
  if (rowIndex !== rows.length) throw new Error(`HSK ${level} grammar reference has unnumbered rows`);
  return points;
}

function courseIntroductions(model, trackId) {
  const occurrences = new Map();
  const course = model.curriculum.tracks.find(({ id }) => id === trackId);
  for (const level of course?.levels ?? []) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) {
        for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) {
          const entries = occurrences.get(id) ?? [];
          entries.push({ level: level.hskLevel, lesson: lesson.id });
          occurrences.set(id, entries);
        }
      }
    }
  }
  return occurrences;
}

function localized(value) {
  return ["en", "es"].every((lang) => typeof value?.[lang] === "string" && value[lang].trim());
}

export function grammarPointCovered(point, lessonIds, sentenceIds, trackId = "hsk") {
  const examples = new Set(point.examples ?? []);
  const exercises = point.exercises ?? [];
  return localized(point.explanation) &&
    examples.size >= 3 && [...examples].every((id) => sentenceIds.has(id)) &&
    exercises.length >= 4 && new Set(exercises.map(({ type }) => type).filter(Boolean)).size >= 2 &&
    lessonIds.has(point.taughtIn?.[trackId]);
}

export function computeCoverage(model, { practiced, hasStroke }, trackId = "hsk") {
  const introductions = courseIntroductions(model, trackId);
  const duplicates = [...introductions].filter(([, entries]) => entries.length > 1);
  const sentenceIds = new Set(model.sentences.map(({ id }) => id));
  const taughtHanzi = new Set();
  const levels = [];
  const reading = [];
  for (const level of [1, 2, 3]) {
    const lexicon = model.words.filter((word) => word.tags.hsk2025Level === level);
    const wordRows = reference(`hsk2025/words-L${level}.txt`);
    const present = new Set();
    for (const word of lexicon) {
      const index = word.tags.hsk2025Index;
      const official = wordRows[index - 1]?.replace(/\d+$/, "");
      const optional = { "没（有）": ["没", "没有"], "有（一）点儿": ["有点儿", "有一点儿"], "有时（候）": ["有时", "有时候"] };
      if (!official || ![official, ...(optional[official] ?? [])].includes(word.hanzi)) {
        throw new Error(`${word.id} does not match syllabus HSK ${level} word ${index}`);
      }
      present.add(index);
    }
    const canonicalByRow = new Map();
    for (const word of lexicon) {
      const entries = introductions.get(word.id);
      if (!entries?.length) continue;
      const index = word.tags.hsk2025Index;
      canonicalByRow.set(index, [...(canonicalByRow.get(index) ?? []), ...entries]);
    }
    const taught = new Set();
    for (const [index, entries] of canonicalByRow) {
      if (entries.length === 1 && entries[0].level === level) taught.add(index);
      else if (entries.length > 1 && !duplicates.some(([id]) => id === wordRows[index - 1])) {
        duplicates.push([wordRows[index - 1], entries]);
      }
    }
    for (const word of model.words) {
      if (introductions.get(word.id)?.some((row) => row.level === level)) {
        for (const char of word.hanzi) taughtHanzi.add(char);
      }
    }
    reading.push(...reference(`hsk2025/hanzi-L${level}.txt`));
    const readingMissing = reading.filter((char) => !taughtHanzi.has(char));
    const writing = level < 3 ? reference("hsk2025/handwriting-L1-2.txt") :
      [...reference("hsk2025/handwriting-L1-2.txt"), ...reference("hsk2025/handwriting-L3.txt")];
    const writingAssets = writing.filter(hasStroke);
    const writingPracticed = writingAssets.filter((char) => practiced(char, level));
    const lessonIds = new Set([...introductions.values()].flatMap((entries) => entries.filter((row) => row.level === level).map((row) => row.lesson)));
    for (const unit of model.curriculum.tracks.find(({ id }) => id === trackId)?.levels.find((row) => row.hskLevel === level)?.units ?? []) {
      for (const lesson of unit.lessons) lessonIds.add(lesson.id);
    }
    const officialPoints = officialGrammar(level);
    const points = model.points.filter((point) => point.level === level);
    if (points.length !== officialPoints.size || points.some(({ id, section, officialText }) => {
      const expected = officialPoints.get(id);
      return section !== expected?.section || officialText !== expected?.officialText;
    })) throw new Error(`HSK ${level} grammar registry does not match the reference`);
    const grammarMissing = points.filter((point) => !grammarPointCovered(point, lessonIds, sentenceIds, trackId));
    const wordMissing = wordRows.filter((_, index) => !taught.has(index + 1));
    const legacy = JSON.parse(readFileSync(new URL(`data/official/hsk20/L${level}.json`, root), "utf8")).map((word) => word.simplified);
    const gf = reference("gf2021/hsk30.csv").filter((row) => row.startsWith(`L${level}-`)).map((row) => row.split(",")[1]);
    const hanzi = new Set(model.words.map((item) => item.hanzi));
    levels.push({
      level, wordRows, present, taught, wordMissing, readingTotal: reading.length, readingMissing,
      writing, writingAssets, writingPracticed, grammarTotal: officialPoints.size, grammarMissing,
      legacy: label(overlap(legacy, hanzi), legacy.length), gf: label(overlap(gf, hanzi), gf.length),
    });
  }
  return { levels, duplicates };
}

export function coverageComplete({ levels, duplicates, everyday }, through) {
  return (!everyday || coverageComplete(everyday, 1)) && !duplicates.some(([, entries]) => entries.some(({ level }) => level <= through)) &&
    levels.filter(({ level }) => level <= through).every((row) => !row.wordMissing.length && !row.readingMissing.length &&
      row.writingPracticed.length === row.writing.length && !row.grammarMissing.length);
}

function render({ levels, duplicates, everyday }) {
  const out = [
    "# HSK curriculum coverage", "",
    "Generated by `npm run coverage` from the [reference snapshots](../data/official/README.md) and the active HSK and Everyday tracks.", "",
    "Vocabulary and grammar rows are new material per level. Reading characters are cumulative. A word counts as taught when it has one canonical introduction in its official level. The lexicon column also counts words with no introduction. Writing requires both a local stroke asset and an assembled writing exercise. Grammar requires a bilingual explanation, three linked examples, four exercises of at least two types, and an assignment to a lesson in that level.", "",
    "| Level | Lexicon | Taught words | Reading characters | Stroke files | Practiced writing | Grammar |",
    "|---|---:|---:|---:|---:|---:|---:|",
  ];
  for (const row of levels) {
    out.push(`| HSK ${row.level} | ${label(row.present.size, row.wordRows.length)} | ${label(row.taught.size, row.wordRows.length)} | ${label(row.readingTotal - row.readingMissing.length, row.readingTotal)} | ${label(row.writingAssets.length, row.writing.length)} | ${label(row.writingPracticed.length, row.writing.length)} | ${label(row.grammarTotal - row.grammarMissing.length, row.grammarTotal)} |`);
  }
  if (everyday) {
    const row = everyday.levels[0];
    out.push(`| Everyday (HSK 1) | ${label(row.present.size, row.wordRows.length)} | ${label(row.taught.size, row.wordRows.length)} | ${label(row.readingTotal - row.readingMissing.length, row.readingTotal)} | ${label(row.writingAssets.length, row.writing.length)} | ${label(row.writingPracticed.length, row.writing.length)} | ${label(row.grammarTotal - row.grammarMissing.length, row.grammarTotal)} |`);
  }
  out.push("", "The first two levels share 100 writing characters. HSK 3 adds 150.", "",
    "## Other reference standards", "",
    "Exact simplified spelling overlap with the lexicon, per level.", "",
    "| Level | HSK 2.0 | GF0025-2021 |", "|---|---:|---:|");
  for (const row of levels) out.push(`| ${row.level} | ${row.legacy} | ${row.gf} |`);
  out.push("", "## Coverage gaps", "");
  for (const row of levels) {
    out.push(`### HSK ${row.level}`, "",
      `- Vocabulary without a canonical introduction (${row.wordMissing.length}). ${row.wordMissing.join("、") || "None."}`,
      `- Reading characters missing from taught vocabulary (${row.readingMissing.length}). ${row.readingMissing.join("、") || "None."}`,
      `- Writing characters without stroke assets (${row.writing.length - row.writingAssets.length}). ${row.writing.filter((char) => !row.writingAssets.includes(char)).join("、") || "None."}`,
      `- Writing characters without a verified exercise and asset (${row.writing.length - row.writingPracticed.length}). ${row.writing.filter((char) => !row.writingPracticed.includes(char)).join("、") || "None."}`,
      `- Grammar points without complete evidence (${row.grammarMissing.length}). ${row.grammarMissing.length ? row.grammarMissing.map(({ id }) => `\`${id}\``).join(", ") : "None."}`, "");
  }
  out.push("### Duplicate introductions", "");
  out.push(...(duplicates.length ? duplicates.map(([id, rows]) => `- \`${id}\` in ${rows.map(({ lesson }) => lesson).join(", ")}`) : ["None."]), "");
  if (everyday && !coverageComplete(everyday, 1)) {
    const row = everyday.levels[0];
    out.push("### Everyday", "",
      `- Vocabulary gaps: ${row.wordMissing.join("、") || "none"}`,
      `- Reading gaps: ${row.readingMissing.join("、") || "none"}`,
      `- Writing gaps: ${row.writing.filter((char) => !row.writingPracticed.includes(char)).join("、") || "none"}`,
      `- Grammar gaps: ${row.grammarMissing.map(({ id }) => id).join(", ") || "none"}`, "");
  }
  out.push("CI enforces full coverage through `COVERAGE_LEVEL` (default 1) with `COVERAGE_STRICT=1`.", "");
  return out.join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const model = loadContent(resolve(fileURLToPath(contentDirectory)));
  const require = createRequire(import.meta.url);
  const { assembleLesson } = require("../lib/assemble.ts");
  const reportFor = (trackId) => {
    const writingLevel = new Map();
    const track = model.curriculum.tracks.find(({ id }) => id === trackId);
    for (const level of track?.levels ?? []) {
      for (const unit of level.units) {
        for (const lesson of unit.lessons) {
          for (const exercise of assembleLesson(lesson.id)) {
            if (exercise.type === "stroke" && !writingLevel.has(exercise.char)) writingLevel.set(exercise.char, level.hskLevel);
          }
        }
      }
    }
    return computeCoverage(model, {
      practiced: (char, level) => (writingLevel.get(char) ?? Infinity) <= level,
      hasStroke: (char) => existsSync(new URL(`public/strokes/${encodeURIComponent(char)}.json`, root)),
    }, trackId);
  };
  const results = reportFor("hsk");
  if (model.curriculum.tracks.some(({ id, levels }) => id === "everyday" && levels.some((level) => level.hskLevel === 1))) {
    results.everyday = reportFor("everyday");
  }
  writeFileSync(new URL("docs/coverage.md", root), render(results));
  const through = Number(process.env.COVERAGE_LEVEL ?? 1);
  if (![1, 2, 3].includes(through)) throw new Error("COVERAGE_LEVEL must be 1, 2 or 3");
  if (!coverageComplete(results, through)) {
    console.log(`Coverage gaps through HSK ${through}. See docs/coverage.md.`);
    if (process.env.COVERAGE_STRICT === "1") process.exitCode = 2;
  } else {
    console.log(`Coverage complete through HSK ${through}. See docs/coverage.md.`);
  }
}
