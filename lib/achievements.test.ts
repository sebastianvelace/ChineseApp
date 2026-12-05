import assert from "node:assert/strict";
import test from "node:test";
import { Rating } from "ts-fsrs";
import { allUnits, keepsCards, trackById } from "./content";
import { ACHIEVEMENT_CATEGORIES, achievements, achievementsPreview, dailyQuests, newAchievements, type Achievement } from "./achievements";
import { messagesFor } from "./i18n";
import { allReadings } from "./readings";
import { emptyProgress, markReadingDone, passNode, passUnits, type ReviewRow } from "./progress-rules";

const now = new Date(2026, 10, 29, 12);

test("a new learner has nothing unlocked", () => {
  assert.equal(achievements(emptyProgress()).filter((row) => row.unlocked).length, 0);
});

test("passing a lesson and reading a text unlock their milestones once", () => {
  let state = passNode(emptyProgress(), "hsk1-u01-l1", "lesson", { ratio: 1, correct: 10, itemIds: ["hsk1-w072", "hsk1-w035"] }, now);
  state = markReadingDone(state, "read-hello", now);
  const unlocked = newAchievements(state, []).map((row) => row.id);
  assert.ok(unlocked.includes("first-lesson"));
  assert.ok(unlocked.includes("first-reading"));
  assert.deepEqual(newAchievements(state, unlocked), []);
});

test("daily quests: the goal plus two that fit the learner, with today's progress", () => {
  const fresh = dailyQuests(emptyProgress(), now);
  assert.equal(fresh[0]?.id, "goal");
  assert.equal(fresh.length, 3);
  assert.ok(!fresh.some((quest) => quest.id === "reviews" || quest.id === "write" || quest.id === "listen"));
  const read = dailyQuests(markReadingDone(emptyProgress(), "read-hello", now), now);
  const quest = read.find((row) => row.id === "read");
  if (quest) assert.equal(quest.done, true);
});

test("hsk1 achievement unlocks after finishing the 18 HSK 1 units regardless of HSK 2", () => {
  const hsk1 = trackById("hsk")!.levels.find((level) => level.hskLevel === 1)!;
  const passed = Object.fromEntries(
    hsk1.units.flatMap((unit) => unit.lessons.map((lesson) => [lesson.id, { ratio: 1, at: now.toISOString() }])),
  );
  const hsk1Achievement = achievements({ ...emptyProgress(), passed }).find((row) => row.id === "hsk1")!;
  assert.equal(hsk1Achievement.max, hsk1.units.length);
  assert.equal(hsk1Achievement.value, hsk1.units.length);
  assert.equal(hsk1Achievement.unlocked, true);
});

test("the preview stays short and shows the two locked milestones closest to completion", () => {
  const row = (id: string, value: number, max: number): Achievement => ({
    id, seal: "字", category: "course", requirement: "achievement.requirement.units", value, max, unlocked: value >= max,
  });
  const rows = [row("a", 1, 1), row("b", 0, 10), row("c", 8, 10), row("d", 3, 3), row("e", 5, 10)];
  assert.deepEqual(achievementsPreview(rows).map(({ id }) => id), ["a", "c", "d", "e"]);
  const more = Array.from({ length: 25 }, (_, i) => row(`earned-${i}`, 1, 1));
  assert.equal(achievementsPreview([...more, ...rows]).length, 6);
});


test("preserves the original badges and provides 50 new bilingual milestones", () => {
  const originals = [
    "first-lesson", "words-10", "streak-3", "first-unit", "first-reading", "reviews-100", "writer-10", "listener-20",
    "words-50", "streak-7", "units-5", "readings-5", "reviews-500", "streak-30", "words-150", "hsk1",
  ];
  const rows = achievements(emptyProgress());
  const ids = new Set(rows.map(({ id }) => id));
  assert.equal(ids.size, rows.length);
  originals.forEach((id) => assert.ok(ids.has(id), id));
  assert.equal(rows.length - originals.length, 50);
  assert.deepEqual(new Set(rows.map(({ category }) => category)), new Set(ACHIEVEMENT_CATEGORIES));
  for (const locale of ["en", "es"] as const) {
    const messages = messagesFor(locale);
    for (const row of rows) {
      assert.ok(messages[`achievement.${row.id}`], `${locale} ${row.id}`);
      assert.ok(messages[row.requirement], `${locale} ${row.requirement}`);
    }
  }
});

test("handwriting and listening milestones need distinct successful practice words", () => {
  const review = (id: string, itemId: string, cardType: ReviewRow["cardType"], rating: number, source: ReviewRow["source"] = "practice"): ReviewRow => ({
    id, itemId, cardType, rating, source, at: now.toISOString(),
  });
  const state = {
    ...emptyProgress(),
    reviews: [
      review("1", "w-好-hao3", "write", Rating.Good),
      review("2", "w-好-hao3", "write", Rating.Easy),
      review("3", "w-你-ni3", "write", Rating.Again),
      review("4", "w-你-ni3", "write", Rating.Good, "lesson"),
      review("5", "w-好-hao3", "listen", Rating.Again),
      review("6", "w-你-ni3", "listen", Rating.Hard),
    ],
  };
  const rows = new Map(achievements(state).map((row) => [row.id, row]));
  assert.equal(rows.get("write-words-5")?.value, 1);
  assert.equal(rows.get("listen-words-5")?.value, 1);
  assert.equal(rows.get("writer-10")?.value, 3);
  assert.equal(rows.get("reviews-10")?.value, 5);
  assert.equal(rows.get("practice-days-3")?.value, 1);
});

test("unit checkpoint badges exclude placement and do not count replays as distinct completions", () => {
  const unit = allUnits()[0];
  const placed = passUnits(emptyProgress(), [unit], "placement", [], now, 1);
  const passed = passUnits(passUnits(placed, [unit], `unit-test:${unit.id}`, [], now, 1), [unit], `unit-test:${unit.id}`, [], now, 1);
  const rows = new Map(achievements(passed).map((row) => [row.id, row]));
  assert.equal(rows.get("checkpoints-5")?.value, 1);
  assert.equal(rows.get("lessons-5")?.value, 0);
  assert.equal(rows.get("talks-5")?.value, 0);
  assert.equal(rows.get("first-unit")?.unlocked, true);
});

test("every milestone is reachable from the published curriculum and tracked practice", () => {
  const units = allUnits();
  const lessons = units.flatMap((unit) => unit.lessons);
  const at = now.toISOString();
  const words = [...new Set(lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds]).filter(keepsCards))];
  const state = {
    ...emptyProgress(),
    passed: Object.fromEntries([...lessons, ...units.map((unit) => unit.teacherTalk)].map(({ id }) => [id, { ratio: 1, at }])),
    seen: words.map((id) => ({ id, at, nodeId: "" })),
    readings: Object.fromEntries(allReadings().map(({ id }) => [id, at])),
    xpEvents: units.slice(0, 5).map(({ id }) => ({ id: `test:unit-test:${id}`, at, amount: 1 })),
    reviews: words.slice(0, 500).map((itemId, i): ReviewRow => ({
      id: String(i), itemId, cardType: i % 2 === 0 ? "write" : "listen", rating: Rating.Good, source: "practice",
      at: new Date(2026, 0, 1 + (i % 30), 12).toISOString(),
    })),
    streak: {
      ...emptyProgress().streak,
      longest: 60,
      activeDays: Array.from({ length: 100 }, (_, i) => new Date(2026, 0, 1 + i, 12).toISOString().slice(0, 10)),
    },
  };
  assert.deepEqual(achievements(state).filter((row) => !row.unlocked).map(({ id }) => id), []);
});

test("the placement test does not unlock word or unit milestones", () => {
  const unit = allUnits()[0];
  const placed = passUnits(emptyProgress(), [unit], "placement:hsk", [], now, 1);
  const rows = new Map(achievements(placed).map((row) => [row.id, row]));
  assert.equal(rows.get("units-1")?.value ?? 0, 0);
  assert.equal(rows.get("words-10")?.value ?? 0, 0);
  const tested = passUnits(emptyProgress(), [unit], `unit-test:${unit.id}`, [], now, 1);
  const testedRows = new Map(achievements(tested).map((row) => [row.id, row]));
  assert.ok((testedRows.get("words-10")?.value ?? 0) > 0);
});
