import assert from "node:assert/strict";
import test from "node:test";
import { Rating } from "ts-fsrs";
import { emptyProgress, type ProgressState } from "./progress-rules";
import { freshCard } from "./srs";
import { weakPracticeQueue, weeklyWeakWords } from "./weak-words";

const NOW = new Date("2026-12-02T12:00:00Z");

function baseState(): ProgressState {
  const seenAt = "2026-11-30T10:00:00Z";
  return {
    ...emptyProgress(),
    seen: [
      { id: "w-你好-ni3hao3", at: seenAt, nodeId: "h25-u01-l1" },
      { id: "w-好-hao3", at: seenAt, nodeId: "h25-u01-l1" },
      { id: "w-我-wo3", at: seenAt, nodeId: "h25-u01-l2" },
    ],
    cards: [
      freshCard("w-你好-ni3hao3", "meaning", "2026-11-30", NOW),
      freshCard("w-你好-ni3hao3", "pinyin", "2026-11-30", NOW),
      freshCard("w-好-hao3", "hanzi", "2026-11-30", NOW),
      freshCard("w-我-wo3", "meaning", "2026-11-30", NOW),
    ],
  };
}

test("weeklyWeakWords ranks recent Again/Hard FSRS misses and ignores items older than 7 days", () => {
  const state: ProgressState = {
    ...baseState(),
    reviews: [
      { id: "r1", itemId: "w-你好-ni3hao3", cardType: "pinyin", rating: Rating.Again, at: "2026-12-01T10:00:00Z", source: "practice" },
      { id: "r2", itemId: "w-你好-ni3hao3", cardType: "pinyin", rating: Rating.Again, at: "2026-12-02T09:00:00Z", source: "practice" },
      { id: "r3", itemId: "w-好-hao3", cardType: "hanzi", rating: Rating.Again, at: "2026-12-02T08:00:00Z", source: "lesson" },
      // Older than 7 days: excluded.
      { id: "r4", itemId: "w-我-wo3", cardType: "meaning", rating: Rating.Again, at: "2026-11-20T08:00:00Z", source: "practice" },
    ],
  };
  const weak = weeklyWeakWords(state, NOW);
  assert.deepEqual(weak.map((row) => row.itemId), ["w-你好-ni3hao3", "w-好-hao3"]);
  assert.equal(weak[0]!.misses, 2);
  assert.equal(weak[0]!.hardestType, "pinyin");
});

test("weeklyWeakWords clears a card type once answered Good or Easy in practice after the miss", () => {
  const state: ProgressState = {
    ...baseState(),
    reviews: [
      { id: "r1", itemId: "w-你好-ni3hao3", cardType: "pinyin", rating: Rating.Again, at: "2026-12-01T10:00:00Z", source: "lesson" },
      { id: "r2", itemId: "w-你好-ni3hao3", cardType: "pinyin", rating: Rating.Good, at: "2026-12-02T10:00:00Z", source: "practice" },
      { id: "r3", itemId: "w-好-hao3", cardType: "hanzi", rating: Rating.Again, at: "2026-12-02T08:00:00Z", source: "practice" },
    ],
  };
  const weak = weeklyWeakWords(state, NOW);
  assert.deepEqual(weak.map((row) => row.itemId), ["w-好-hao3"]);
});

test("weakPracticeQueue builds a compact 60s deck starting with each word's hardest card type", () => {
  const state: ProgressState = {
    ...baseState(),
    reviews: [
      { id: "r1", itemId: "w-你好-ni3hao3", cardType: "pinyin", rating: Rating.Again, at: "2026-12-02T09:00:00Z", source: "practice" },
      { id: "r2", itemId: "w-好-hao3", cardType: "hanzi", rating: Rating.Again, at: "2026-12-02T08:00:00Z", source: "practice" },
    ],
  };
  const deck = weakPracticeQueue(state, NOW, { types: ["meaning", "pinyin", "hanzi"] }, 6);
  assert.ok(deck.length > 0 && deck.length <= 6);
  assert.equal(deck[0]!.itemId, "w-你好-ni3hao3");
  assert.equal(deck[0]!.cardType, "pinyin");
  assert.equal(deck[1]!.itemId, "w-好-hao3");
  assert.equal(deck[1]!.cardType, "hanzi");
});
