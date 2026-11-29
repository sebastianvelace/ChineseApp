import assert from "node:assert/strict";
import test from "node:test";
import { emptyProgress } from "./progress-rules";
import { normalizeProgress, parseProgressExport, serializeProgress } from "./progress-schema";
import { defaultPracticeSettings } from "./practice-settings";

test("progress export round-trips the current schema", () => {
  const progress = emptyProgress();
  progress.onboarded = true;
  progress.locale = "es";
  const parsed = parseProgressExport(serializeProgress(progress, "2026-10-13T00:00:00.000Z"));
  assert.equal(parsed.ok, true);
  if (parsed.ok) assert.deepEqual(parsed.data, progress);
});

test("unversioned progress migrates with safe defaults", () => {
  const migrated = normalizeProgress({ onboarded: true, dailyGoal: 50, streak: { current: 3, activeDays: ["2026-10-13"] } });
  assert.equal(migrated.schemaVersion, 2);
  assert.deepEqual(migrated.practice, defaultPracticeSettings());
  assert.equal(migrated.onboarded, true);
  assert.equal(migrated.dailyGoal, 50);
  assert.equal(migrated.streak.current, 3);
  assert.deepEqual(migrated.streak.activeDays, ["2026-10-13"]);
});

test("future export versions are rejected", () => {
  const result = parseProgressExport(JSON.stringify({ format: "hanlu-progress", version: 999, progress: {} }));
  assert.deepEqual(result, { ok: false, reason: "future-version" });
});

test("version 1 exports still import, and bad settings fall back to defaults", () => {
  const raw = JSON.stringify({ format: "hanlu-progress", version: 1, progress: { onboarded: true, practice: { retention: 0.5, newPerDay: 20, cardTypes: { meaning: false, pinyin: false, hanzi: false } } } });
  const result = parseProgressExport(raw);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.data.practice.retention, 0.9);
  assert.equal(result.data.practice.newPerDay, 20);
  assert.equal(result.data.practice.cardTypes.meaning, true);
});

test("listen and write cards survive a save", () => {
  const progress = emptyProgress();
  progress.cards = [{ itemId: "a", cardType: "write", introducedOn: "2026-10-09", due: "2026-10-10T00:00:00.000Z", stability: 1, difficulty: 5, elapsed_days: 0, scheduled_days: 1, learning_steps: 0, reps: 1, lapses: 0, state: 2, last_review: null }];
  assert.equal(normalizeProgress(progress).cards[0]?.cardType, "write");
});

test("the type answer mode survives a save", () => {
  const progress = emptyProgress();
  progress.practice = { ...progress.practice, answerMode: "type" };
  assert.equal(normalizeProgress(progress).practice.answerMode, "type");
  assert.equal(normalizeProgress({ ...progress, practice: { answerMode: "nope" } }).practice.answerMode, "quiz");
});

test("old pinyin settings migrate to pinyin modes", () => {
  assert.equal(normalizeProgress({ pinyin: true }).pinyinMode, "auto");
  assert.equal(normalizeProgress({ pinyin: false }).pinyinMode, "never");
  assert.equal(normalizeProgress({ pinyin: false }).pinyin, false);
  assert.equal(normalizeProgress({ pinyinMode: "always" }).pinyinMode, "always");
});
