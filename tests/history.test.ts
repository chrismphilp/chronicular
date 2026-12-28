import assert from "node:assert/strict";
import test from "node:test";
import { parseScores, scoreHistory } from "../src/game/history.ts";

test("only completed days through today count, including zero and rounding half up", () => {
  const scores = { "2026-12-23": 0, "2026-12-24": 95, "2026-12-25": 100 };

  assert.deepEqual(scoreHistory(scores, "2026-12-22"), {
    days: [],
    average: null,
    current: 0,
    longest: 0,
  });
  assert.equal(scoreHistory(scores, "2026-12-23").average, 0);
  assert.deepEqual(scoreHistory(scores, "2026-12-24"), {
    days: ["2026-12-24", "2026-12-23"],
    average: 48,
    current: 2,
    longest: 2,
  });
});

test("a streak survives until a full London day is missed and retains the personal best", () => {
  const scores = { "2027-01-01": 90, "2026-12-30": 100, "2026-12-31": 65 };

  assert.equal(scoreHistory(scores, "2027-01-02").current, 3);
  assert.equal(scoreHistory(scores, "2027-01-03").current, 0);
  const afterGap = scoreHistory({ ...scores, "2027-01-03": 85 }, "2027-01-03");

  assert.equal(afterGap.current, 1);
  assert.equal(afterGap.longest, 3);
  assert.deepEqual(afterGap.days, ["2027-01-03", "2027-01-01", "2026-12-31", "2026-12-30"]);
});

test("both London clock changes and a leap day count as consecutive days", () => {
  for (const dates of [
    ["2027-03-27", "2027-03-28", "2027-03-29"],
    ["2027-10-30", "2027-10-31", "2027-11-01"],
    ["2028-02-28", "2028-02-29", "2028-03-01"],
  ]) {
    const scores = Object.fromEntries(dates.map((day) => [day, 100]));

    assert.equal(scoreHistory(scores, dates[2]).current, 3);
  }
});

test("corrupt history entries don't hide valid ones or break a new game", () => {
  for (const item of [null, "{", "null", "[]", "1"]) {
    assert.deepEqual(parseScores(item), {});
  }

  const scores = parseScores(
    JSON.stringify({
      "2026-02-29": 55,
      "2026-12-32": 100,
      bad: 0,
      "2026-12-01": 4,
      "2026-12-02": "80",
      "2026-12-03": 105,
      "2026-12-04": -5,
      "2026-12-05": 0,
      "2026-12-06": 90,
    })
  );

  assert.deepEqual(scores, { "2026-12-05": 0, "2026-12-06": 90 });
});
