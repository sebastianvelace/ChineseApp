import assert from "node:assert/strict";
import test from "node:test";
import { noticeHidden } from "./notice-snooze";

test("a hidden notice stays hidden for a week, then comes back", () => {
  const now = new Date("2026-12-05T12:00:00Z");
  assert.equal(noticeHidden(null, now), false);
  assert.equal(noticeHidden("not a date", now), false);
  assert.equal(noticeHidden("2026-12-01T12:00:00Z", now), true);
  assert.equal(noticeHidden("2026-11-28T11:59:00Z", now), false);
  // A clock that moved backwards does not hide it forever.
  assert.equal(noticeHidden("2027-01-01T00:00:00Z", now), false);
});
