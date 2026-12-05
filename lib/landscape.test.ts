import assert from "node:assert/strict";
import test from "node:test";
import { landscapeLevel } from "./landscape";

test("each HSK level has its scene and everything else uses the village", () => {
  assert.equal(landscapeLevel("hsk1-2025"), 1);
  assert.equal(landscapeLevel("hsk2-2025"), 2);
  assert.equal(landscapeLevel("hsk3-2025"), 3);
  assert.equal(landscapeLevel("everyday-2025"), "everyday");
  assert.equal(landscapeLevel("everyday-situations-2025"), "everyday");
});
