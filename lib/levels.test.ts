import assert from "node:assert/strict";
import test from "node:test";
import { levelSpan } from "./i18n";

test("level span gives the XP band of the current level", () => {
  assert.deepEqual(levelSpan(0), { floor: 0, next: 50 });
  assert.deepEqual(levelSpan(60), { floor: 50, next: 150 });
  assert.deepEqual(levelSpan(799), { floor: 400, next: 800 });
  assert.deepEqual(levelSpan(800), { floor: 800, next: 1200 });
  assert.deepEqual(levelSpan(1300), { floor: 1200, next: 1600 });
});
