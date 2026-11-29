import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { contentDirectory, indexContent, loadContent } from "./content-model.mjs";
import { knownWordViolations } from "./validate/known-words.mjs";
import { referenceProblems } from "./validate/references.mjs";

const load = () => loadContent(fileURLToPath(contentDirectory).replace(/\/$/, ""));

test("the generated index includes canonical and legacy ids and detects collisions", () => {
  const { files, words } = load();
  const { idIndex, problems } = indexContent(files);
  assert.deepEqual(problems, []);
  const word = words.find((row) => row.legacyIds.includes("hsk1-w072"));
  assert.equal(idIndex.aliases["hsk1-w072"], word.id);
  assert.match(idIndex.ids[word.id], /^lexicon\/words\.json/);
  words.push(structuredClone(word));
  assert.ok(indexContent(files).problems.some((problem) => problem.includes(`duplicate id ${word.id}`)));
});

test("a missing target and a word introduced after its first appearance are rejected", () => {
  const model = load();
  const [first, second] = model.curriculum.tracks[0].levels[0].units[0].lessons;
  const id = first.targetWordIds.shift();
  second.targetWordIds.push(id, "w-missing");
  assert.ok(referenceProblems(model).includes(`${second.id} references missing id w-missing`));
  assert.ok(knownWordViolations(model).some((row) => row.where.includes(first.id) && row.id === id));
});
