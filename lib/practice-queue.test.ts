import assert from "node:assert/strict";
import test from "node:test";
import { deferExtraNewCards, extraPractice, localDay, nextMorning, nextReviewAt, practiceQueue, rankNewCards, untilText, wordSession } from "./practice-queue";
import { freshCard } from "./srs";
import type { CardType, SavedCard } from "./srs";

const now = new Date(2026, 9, 9, 15, 0, 0);
const day = localDay(now);

function card(itemId: string, cardType: CardType, introducedOn: string, due = now.toISOString()): SavedCard {
  return {
    itemId,
    cardType,
    introducedOn,
    due,
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    state: 1,
    last_review: null,
  };
}

function pack(ids: string[], introducedOn: string): SavedCard[] {
  const types: CardType[] = ["meaning", "pinyin", "hanzi"];
  return ids.flatMap((id) => types.map((cardType) => card(id, cardType, introducedOn)));
}

test("practice keeps ten new cards, oldest word first, then shows them by card type", () => {
  const ids = ["w1", "w2", "w3", "w4", "w5"];
  const seen = ids.map((id, index) => ({ id, at: `2026-10-09T10:00:0${index}.000Z` }));
  const queue = practiceQueue(pack(ids, day), seen, now);
  assert.equal(queue.length, 10);
  assert.deepEqual(
    queue.map((row) => `${row.itemId}:${row.cardType}`),
    [
      "w1:meaning",
      "w2:meaning",
      "w3:meaning",
      "w4:meaning",
      "w1:pinyin",
      "w2:pinyin",
      "w3:pinyin",
      "w1:hanzi",
      "w2:hanzi",
      "w3:hanzi",
    ],
  );
});

test("same seen time fills from the seen list, meaning then pinyin then hanzi", () => {
  const seen = [
    { id: "b", at: "2026-10-09T10:00:00.000Z" },
    { id: "a", at: "2026-10-09T10:00:00.000Z" },
  ];
  const ranked = rankNewCards([...pack(["a"], day), ...pack(["b"], day)], seen);
  assert.deepEqual(
    ranked.map((row) => `${row.itemId}:${row.cardType}`),
    ["b:meaning", "b:pinyin", "b:hanzi", "a:meaning", "a:pinyin", "a:hanzi"],
  );
});

test("due reviews stay in the session and new cards still stop at ten", () => {
  const ids = ["n1", "n2", "n3", "n4"];
  const seen = [...ids, "o1", "o2", "o3", "o4", "o5"].map((id, index) => ({ id, at: `2026-10-09T10:00:0${index}.000Z` }));
  const older = ["o1", "o2", "o3", "o4", "o5"].map((id) => card(id, "meaning", "2026-10-08"));
  const queue = practiceQueue([...older, ...pack(ids, day)], seen, now);
  assert.equal(queue.length, 15);
  assert.equal(queue.filter((row) => row.introducedOn === "2026-10-08").length, 5);
  assert.equal(queue.filter((row) => row.introducedOn === day).length, 10);
});

test("a session never holds more than twenty due reviews", () => {
  const older = Array.from({ length: 25 }, (_, index) => card(`o${index}`, "meaning", "2026-10-01"));
  const seen = older.map((row) => ({ id: row.itemId, at: "2026-10-01T00:00:00.000Z" }));
  assert.equal(practiceQueue(older, seen, now).length, 20);
});

test("a due card for a word the learner has not passed stays out", () => {
  const seen = [{ id: "ni", at: "2026-10-09T10:00:00.000Z" }];
  const queue = practiceQueue([card("ni", "meaning", day), card("ta", "meaning", day)], seen, now);
  assert.deepEqual(queue.map((row) => row.itemId), ["ni"]);
});

test("cards past the daily cap wait until 00:05 tomorrow", () => {
  const ids = ["w1", "w2", "w3", "w4"];
  const seen = ids.map((id, index) => ({ id, at: `2026-10-09T10:00:0${index}.000Z` }));
  const deferred = deferExtraNewCards(pack(ids, day), seen, day);
  const parked = deferred.filter((row) => row.due === nextMorning(day));
  assert.equal(parked.length, 2);
  assert.deepEqual(
    parked.map((row) => `${row.itemId}:${row.cardType}`),
    ["w4:pinyin", "w4:hanzi"],
  );
  const morning = new Date(nextMorning(day));
  assert.equal(morning.getHours(), 0);
  assert.equal(morning.getMinutes(), 5);
  assert.equal(practiceQueue(deferred, seen, now).length, 10);
});

test("practice this word is meaning, pinyin, then hanzi, even when nothing is due", () => {
  const later = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
  const cards = [
    card("ni", "hanzi", day, later),
    card("ta", "meaning", day, later),
    card("ni", "pinyin", day, later),
    card("ni", "meaning", day, later),
  ];
  assert.deepEqual(
    wordSession(cards, "ni").map((row) => row.cardType),
    ["meaning", "pinyin", "hanzi"],
  );
  assert.equal(practiceQueue(cards, [{ id: "ni", at: now.toISOString() }, { id: "ta", at: now.toISOString() }], now).length, 0);
});

test("settings change the new-card cap, session size and card types", () => {
  const ids = ["w1", "w2", "w3", "w4", "w5"];
  const seen = ids.map((id, index) => ({ id, at: `2026-10-09T10:00:0${index}.000Z` }));
  const cards = pack(ids, day);
  assert.equal(practiceQueue(cards, seen, now, { newPerDay: 5 }).length, 5);
  assert.equal(practiceQueue(cards, seen, now, { newPerDay: 30, sessionSize: 12 }).length, 12);
  const onlyMeaning = practiceQueue(cards, seen, now, { types: ["meaning"], newPerDay: 30 });
  assert.deepEqual([...new Set(onlyMeaning.map((row) => row.cardType))], ["meaning"]);
});

test("listen and write cards appear for known words before they are stored", () => {
  const seen = [{ id: "o1", at: "2026-10-01T10:00:00.000Z" }, { id: "o2", at: "2026-10-01T10:00:01.000Z" }];
  const later = new Date(now.getTime() + 86_400_000).toISOString();
  const cards = [card("o1", "meaning", "2026-10-01", later), card("o2", "meaning", "2026-10-01", later)];
  const queue = practiceQueue(cards, seen, now, { types: ["meaning", "listen", "write"], eligible: (id, type) => type === "listen" || id === "o1" });
  assert.deepEqual(queue.map((row) => `${row.itemId}:${row.cardType}`), ["o1:listen", "o2:listen", "o1:write"]);
  assert.ok(queue.every((row) => row.introducedOn === day && row.reps === 0));
});

test("unsaved cards respect the room left in today's new-card cap", () => {
  const seen = [{ id: "o1", at: "2026-10-01T10:00:00.000Z" }, ...["w1", "w2", "w3"].map((id, index) => ({ id, at: `2026-10-09T10:00:0${index}.000Z` }))];
  const later = new Date(now.getTime() + 86_400_000).toISOString();
  const cards = [card("o1", "meaning", "2026-10-01", later), ...pack(["w1", "w2", "w3"], day)];
  const queue = practiceQueue(cards, seen, now, { types: ["meaning", "pinyin", "hanzi", "listen"], newPerDay: 10, eligible: () => true });
  assert.equal(queue.filter((row) => row.cardType === "listen").length, 1);
});

test("word session adds unsaved enabled types", () => {
  const cards = [card("ni", "meaning", day), card("ni", "pinyin", day)];
  assert.deepEqual(
    wordSession(cards, "ni", { types: ["meaning", "write"], eligible: () => true }, now).map((row) => row.cardType),
    ["meaning", "write"],
  );
});

test("next review time and practice-anyway cards come from seen words with later due dates", () => {
  const now = new Date("2026-11-29T12:00:00.000Z");
  const make = (itemId: string, hours: number) => ({ ...freshCard(itemId, "meaning", "2026-11-28", new Date(now.getTime() + hours * 3_600_000)), state: 2 });
  const cards = [make("a", 3), make("b", 30), make("c", 5)];
  const seen = [{ id: "a", at: "x" }, { id: "b", at: "x" }, { id: "c", at: "x" }];
  assert.equal(nextReviewAt(cards, seen, now), now.getTime() + 3 * 3_600_000);
  assert.deepEqual(extraPractice(cards, seen, now).map((card) => card.itemId), ["a", "c", "b"]);
  assert.equal(nextReviewAt(cards, [], now), null);
  assert.equal(untilText(now.getTime() + 3 * 3_600_000, now.getTime()), "3 h");
  assert.equal(untilText(now.getTime() + 20 * 60_000, now.getTime()), "20 min");
  assert.equal(untilText(now.getTime() + 50 * 3_600_000, now.getTime()), "2 d");
});
