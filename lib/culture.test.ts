import assert from "node:assert/strict";
import test from "node:test";
import { dailyCultureFact } from "./culture";

test("daily culture facts are stable within a day", () => {
  // Local times: the fact follows the learner's calendar day in any time zone.
  const morning = dailyCultureFact(new Date(2026, 9, 13, 0, 30));
  const evening = dailyCultureFact(new Date(2026, 9, 13, 23, 30));
  assert.equal(morning.id, evening.id);
});

test("daily culture facts rotate through the collection", () => {
  const first = dailyCultureFact(new Date(2026, 9, 13, 12));
  const next = dailyCultureFact(new Date(2026, 9, 14, 12));
  assert.notEqual(first.id, next.id);
});
