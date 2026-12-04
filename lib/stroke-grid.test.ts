import assert from "node:assert/strict";
import { test } from "node:test";
import { gridSize } from "./stroke-grid";

test("portrait phone: the width decides the pad", () => {
  assert.equal(gridSize(343, 760), 300);
  assert.equal(gridSize(250, 760), 240);
});

test("landscape phone: the height caps the pad so it fits on screen", () => {
  assert.equal(gridSize(700, 390), 220);
});

test("tablet in either orientation keeps the full pad", () => {
  assert.equal(gridSize(680, 1180), 300);
  assert.equal(gridSize(760, 820), 300);
});

test("never smaller than the minimum usable pad", () => {
  assert.equal(gridSize(120, 300), 160);
});
