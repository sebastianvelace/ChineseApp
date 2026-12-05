import assert from "node:assert/strict";
import test from "node:test";
import { mockExams } from "./exam";
import { mockExamCatalog } from "./exam-catalog";

test("the mock exam catalog lists every exam with its title", () => {
  for (const level of [1, 2, 3]) {
    assert.deepEqual(
      mockExamCatalog(level).map(({ id, title }) => ({ id, title })),
      mockExams(level).map(({ id, title }) => ({ id, title })),
      `content/exams/catalog.json is out of date for HSK ${level}`,
    );
  }
});
