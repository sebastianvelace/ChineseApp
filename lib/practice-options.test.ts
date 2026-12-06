import assert from "node:assert/strict";
import test from "node:test";
import { canWrite, queueOptions } from "./practice-options";
import { defaultPracticeSettings } from "./practice-settings";

test("write cards need stroke data for every character and at most two characters", () => {
  assert.equal(canWrite("hsk1-w072", () => true), true);
  assert.equal(canWrite("hsk1-w072", () => false), false);
  assert.equal(canWrite("not-a-word", () => true), false);
});

test("listen cards can use bundled audio without browser speech", () => {
  const settings = { ...defaultPracticeSettings(), cardTypes: { meaning: true, pinyin: false, hanzi: false, listen: true, write: false } };
  const options = queueOptions(settings, false);
  assert.deepEqual(options.types, ["meaning", "listen"]);
  assert.equal(options.eligible?.("hsk1-w072", "listen"), true);
  assert.equal(options.eligible?.("not-a-word", "listen"), false);
});
