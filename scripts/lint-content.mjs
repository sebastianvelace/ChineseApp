import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentDirectory, indexContent, loadContent } from "./content-model.mjs";
import { examProblems } from "./validate/exams.mjs";
import { copyProblemsInJson } from "./validate/copy.mjs";
import { knownWordViolations } from "./validate/known-words.mjs";
import { linguisticProblems } from "./validate/linguistic.mjs";
import { referenceProblems } from "./validate/references.mjs";
import { sentenceProblems } from "./validate/sentences.mjs";
import { themeReport } from "./validate/themes.mjs";

const dir = resolve(process.argv.find((arg, index) => index > 1 && !arg.startsWith("--")) ?? fileURLToPath(contentDirectory));
const model = loadContent(dir);
const problems = [];
const mode = process.argv.includes("--validate-i1") ? "i1" : process.argv.includes("--validate-pinyin") ? "pinyin" : process.argv.includes("--validate-themes") ? "themes" : process.argv.includes("--validate-sentences") ? "sentences" : "all";
if (mode === "all") {
  const { problems: indexProblems, idIndex } = indexContent(model.files);
  problems.push(...indexProblems);
  const indexPath = resolve(dir, "id-index.json");
  const index = JSON.stringify(idIndex, null, 2) + "\n";
  if (process.argv.includes("--write-index") && problems.length === 0) writeFileSync(indexPath, index);
  else if (readFileSync(indexPath, "utf8") !== index) problems.push("id-index.json is stale. Run npm run content:index.");
  problems.push(...referenceProblems(model), ...examProblems(model));
  for (const [name, file] of Object.entries(model.files)) problems.push(...copyProblemsInJson(file, name));
}
if (mode === "all" || mode === "themes") {
  const { errors, warnings } = themeReport(model);
  problems.push(...errors);
  for (const warning of warnings) console.warn(`warning: ${warning}`);
}
if (mode === "all" || mode === "sentences") problems.push(...sentenceProblems(model));
if (mode === "all" || mode === "pinyin") problems.push(...linguisticProblems(model));
if (mode === "all" || mode === "i1") {
  for (const row of knownWordViolations(model)) {
    problems.push(`${row.where} uses ${row.text} (${row.id ?? "unlisted"}) before it is taught in this track. ${row.taughtIn ? `Introduced at ${row.taughtIn}` : "No teaching lesson in this track"}.`);
  }
}

if (problems.length) {
  for (const problem of problems) console.error(problem);
  console.error(`${problems.length} content errors`);
  process.exitCode = 1;
} else {
  console.log(`content ok (${dir})`);
}
