import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeProgress } from "./progress-schema";
import { baseXp, completionEvent, completionXp, XP } from "./xp";

const day = "2026-11-29";
const at = (hour: number) => new Date(2026, 10, 29, hour).toISOString();

test("the XP table: lessons 10 + 1 per first-try answer up to 20, reviews 10, tests 15 (+5 at 90%)", () => {
  assert.equal(baseXp("lesson", { correct: 0 }), 10);
  assert.equal(baseXp("lesson", { correct: 7 }), 17);
  assert.equal(baseXp("lesson", { correct: 30 }), XP.lessonMax);
  assert.equal(baseXp("review"), 10);
  assert.equal(baseXp("test", { ratio: 0.85 }), 15);
  assert.equal(baseXp("test", { ratio: 0.9 }), 20);
  assert.equal(baseXp("reading"), 5);
  assert.equal(baseXp("mock"), 30);
});

test("finishing something never earns 0, and a same-day replay earns half", () => {
  for (const kind of ["lesson", "review", "talk", "test", "reading", "mock"] as const) {
    assert.ok(completionXp([], kind, "n", day) > 0, kind);
    const earlier = [{ id: `${kind}:n`, amount: 10, at: at(9) }];
    const replay = completionXp(earlier, kind, "n", day);
    assert.ok(replay > 0 && replay <= Math.ceil(baseXp(kind) / 2), kind);
  }
  assert.equal(completionXp([{ id: "review:n", amount: 10, at: at(9) }], "review", "n", "2026-11-30"), 10);
});

test("a review opened after its unit test was passed still earns XP", () => {
  const events = [{ id: "test:unit-test:hsk1-u01", amount: 15, at: at(9) }];
  assert.equal(completionXp(events, "review", "hsk1-u01-rv", day), 10);
});

test("the first completion keeps the old event id; later ones get a unique replay id", () => {
  const now = new Date(2026, 10, 29, 10);
  assert.equal(completionEvent([], "lesson", "l1", now, 12).id, "lesson:l1");
  const again = completionEvent([{ id: "lesson:l1", amount: 12, at: at(9) }], "lesson", "l1", now, 6);
  assert.equal(again.id, `lesson-replay:l1:${now.toISOString()}`);
});

test("saved XP history is kept as it was", () => {
  const events = [
    { id: "lesson:hsk1-u01-l1", amount: 28, at: at(8) },
    { id: "lesson-replay:hsk1-u01-l1:2026-11-29", amount: 5, at: at(9) },
    { id: "test:unit-test:hsk1-u02", amount: 15, at: at(10) },
  ];
  const restored = normalizeProgress({ schemaVersion: 2, onboarded: true, xpEvents: events });
  assert.deepEqual(restored.xpEvents, events);
});
