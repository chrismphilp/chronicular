import assert from "node:assert/strict";
import test from "node:test";
import { londonDay, nextMidnight } from "../src/game/london.ts";

test("the London day changes at 00:00 GMT or 23:00 UTC in British Summer Time", () => {
  for (const [date, next, instant] of [
    ["2026-12-31", "2027-01-01", "2027-01-01T00:00:00Z"],
    ["2026-06-30", "2026-07-01", "2026-06-30T23:00:00Z"],
    ["2028-02-28", "2028-02-29", "2028-02-29T00:00:00Z"],
  ]) {
    const boundary = Date.parse(instant);

    assert.equal(nextMidnight(date), boundary);
    assert.equal(londonDay(new Date(boundary - 1)), date);
    assert.equal(londonDay(new Date(boundary)), next);
  }
});

test("the spring puzzle lasts 23 hours and the autumn puzzle lasts 25", () => {
  const hour = 3_600_000;

  assert.equal(nextMidnight("2026-03-29") - nextMidnight("2026-03-28"), 23 * hour);
  assert.equal(nextMidnight("2026-10-25") - nextMidnight("2026-10-24"), 25 * hour);
});
