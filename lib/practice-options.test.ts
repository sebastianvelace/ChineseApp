import assert from "node:assert/strict";
import test from "node:test";
import { canWrite, queueOptions } from "./practice-options";
import { defaultPracticeSettings } from "./practice-settings";

test("write cards need stroke data for every character and at most two characters", () => {
  assert.equal(canWrite("hsk1-w072", () => true), true);
  assert.equal(canWrite("hsk1-w072", () => false), false);
  assert.equal(canWrite("not-a-word", () => true), false);
});

test("listen cards drop out when the browser has no speech", () => {
  const settings = { ...defaultPracticeSettings(), cardTypes: { meaning: true, pinyin: false, hanzi: false, listen: true, write: false } };
  assert.deepEqual(queueOptions(settings, false).types, ["meaning"]);
  assert.deepEqual(queueOptions(settings, true).types, ["meaning", "listen"]);
});
