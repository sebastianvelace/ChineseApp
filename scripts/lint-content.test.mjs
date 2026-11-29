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

test("coverage separates lexicon overlap from canonical teaching and detects repeated introductions", async () => {
  const { computeCoverage, coverageComplete } = await import("./coverage.mjs");
  const model = load();
  const opts = { practiced: () => false, hasStroke: () => true };
  const before = computeCoverage(model, opts);
  const [first, second] = model.curriculum.tracks[0].levels[0].units[0].lessons;
  const id = first.targetWordIds[0];
  second.targetWordIds.push(id);
  const after = computeCoverage(model, opts);
  assert.equal(after.levels[0].present.size, before.levels[0].present.size);
  assert.equal(after.levels[0].taught.size, before.levels[0].taught.size - 1);
  assert.ok(after.duplicates.some(([duplicate]) => duplicate === id));
  assert.equal(coverageComplete(after, 1), false);
});

test("grammar coverage requires distinct linked examples and two exercise types", async () => {
  const { grammarPointCovered } = await import("./coverage.mjs");
  const lessons = new Set(["l1"]);
  const sentences = new Set(["s1", "s2", "s3"]);
  const point = {
    explanation: { en: "Example", es: "Ejemplo" }, taughtIn: { hsk: "l1" },
    examples: [...sentences], exercises: ["fill", "fill", "choose", "choose"].map((type) => ({ type })),
  };
  assert.equal(grammarPointCovered(point, lessons, sentences), true);
  assert.equal(grammarPointCovered({ ...point, examples: ["s1", "s1", "s2"] }, lessons, sentences), false);
  assert.equal(grammarPointCovered({ ...point, exercises: point.exercises.map(() => ({ type: "fill" })) }, lessons, sentences), false);
});
