import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { getLearnable } from "./content";
import { canonicalContentId } from "./content-ids";
import { mergeProgress } from "./sync-merge";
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
  assert.equal(migrated.schemaVersion, 3);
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

const v2Export = readFileSync("tests/fixtures/progress-v2.json", "utf8");

test("an export produced by the v2 app migrates ids without changing FSRS schedules or XP events", () => {
  const legacy = JSON.parse(v2Export).progress;
  const imported = parseProgressExport(v2Export);
  assert.ok(imported.ok);
  const { data } = imported;
  assert.equal(data.schemaVersion, 3);
  assert.deepEqual(data.xpEvents, legacy.xpEvents);
  assert.deepEqual(data.passed, legacy.passed);
  assert.deepEqual(data.readings, legacy.readings);
  assert.deepEqual(data.seen, legacy.seen.map((row: typeof data.seen[number]) => ({ ...row, id: canonicalContentId(row.id) })));
  assert.deepEqual(data.cards, legacy.cards.map((row: typeof data.cards[number]) => ({ ...row, itemId: canonicalContentId(row.itemId) })));
  assert.deepEqual(data.reviews, legacy.reviews.map((row: typeof data.reviews[number]) => ({ ...row, itemId: canonicalContentId(row.itemId) })));
  assert.deepEqual(getLearnable("hsk1-w072"), getLearnable("w-你-ni3"));
  assert.deepEqual(getLearnable("sup-ba"), getLearnable("w-吧-ba5"));
  assert.deepEqual(parseProgressExport(serializeProgress(data)), imported);
});

test("sync merges v2 with v3 on canonical ids and keeps the newest review schedule", () => {
  const legacy = JSON.parse(v2Export).progress;
  const migrated = normalizeProgress(legacy);
  const newer = { ...migrated.cards[0], last_review: "2026-11-30T15:00:00.000Z", stability: 20 };
  const local = { ...migrated, cards: [newer, ...migrated.cards.slice(1)] };
  const merged = mergeProgress(local, legacy);
  assert.equal(merged.cards.length, migrated.cards.length);
  assert.deepEqual(merged.cards[0], newer);
  assert.equal(merged.seen.length, migrated.seen.length);
  assert.equal(merged.reviews.length, migrated.reviews.length);
  assert.deepEqual(merged.xpEvents, [...migrated.xpEvents].sort((a, b) => a.at.localeCompare(b.at)));
});
