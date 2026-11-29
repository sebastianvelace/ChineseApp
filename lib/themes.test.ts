import assert from "node:assert/strict";
import test from "node:test";
import { themeReport } from "../scripts/validate/themes.mjs";
import { contentDirectory, loadContent } from "../scripts/content-model.mjs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const word = (id: string, theme: string) => ({ id, hanzi: id, theme });
const model = (ids: string[]) => ({
  words: [word("a", "food"), word("b", "food"), word("c", "dates"), word("d", "school"), word("e", "school"), word("f", "general")],
  curriculum: { tracks: [{ id: "hsk", levels: [{ units: [{ id: "u1", themes: ["food", "general"], lessons: [{ id: "u1-l1", targetWordIds: ids, supportTargetIds: [] }] }] }] }] },
});

test("one off-theme word passes, two warn, three fail", () => {
  assert.deepEqual(themeReport(model(["a", "b", "c", "f"])), { errors: [], warnings: [] });
  assert.equal(themeReport(model(["a", "c", "d", "f"])).warnings.length, 1);
  assert.equal(themeReport(model(["a", "c", "d", "e"])).errors.length, 1);
});

test("a taught word without a theme tag is an error", () => {
  const broken = model(["a"]);
  broken.words = [{ id: "a", hanzi: "a" } as never];
  assert.equal(themeReport(broken).errors.length, 1);
});

test("the real course has no theme errors and every lesson has at most one off-theme word", () => {
  const { errors, warnings } = themeReport(loadContent(resolve(fileURLToPath(contentDirectory))));
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});
