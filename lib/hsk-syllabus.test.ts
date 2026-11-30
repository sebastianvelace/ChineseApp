import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import snapshot from "@/data/official/hsk2025/word-rows.json";
import { syllabusForms } from "./hsk-syllabus";

test("official browser rows exactly match the source snapshots", () => {
  for (const [level, rows] of Object.entries(snapshot)) {
    const path = new URL(`../data/official/hsk2025/words-L${level}.txt`, import.meta.url);
    assert.deepEqual(rows, readFileSync(path, "utf8").trim().split(/\r?\n/));
  }
  assert.deepEqual(syllabusForms("有（一）点儿／一点儿2"), ["有（一）点儿", "有点儿", "有一点儿", "一点儿"]);
});
