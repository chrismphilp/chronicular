import assert from "node:assert/strict";
import test from "node:test";
import { Rules } from "../src/game/puzzle.ts";
import { pointsFor } from "../src/game/score.ts";
import { validSubmission } from "../src/game/validateScore.ts";
import { emptyCounts, standing, validDistribution } from "../src/scores/distribution.ts";

test("all possible results have a bucket, including a zero and a perfect score", () => {
  const counts = emptyCounts();

  for (let misses = 0; misses < counts.length; misses++) {
    const points = pointsFor({ guesses: Rules.Figures + misses, timeouts: 0 }, Rules.Figures);

    counts[points / Rules.MissCost]++;
  }

  assert.equal(counts.length, 21);
  assert.ok(counts.every((n) => n === 1));
  assert.equal(pointsFor({ guesses: 60, timeouts: 1 }, Rules.Figures), 0);
  assert.equal(pointsFor({ guesses: 0, timeouts: 7 }, Rules.Figures), 65);
});

test("rank counts only strictly better scores and handles the first result", () => {
  const counts = emptyCounts();

  counts[18] = 1;
  assert.equal(standing(counts, 90), "First to finish today!");
  counts[16] = 4;
  counts[20] = 2;
  assert.equal(standing(counts, 100), "Joint #1 of 7 today");
  assert.equal(standing(counts, 90), "Rank #3 of 7 today");
  assert.equal(standing(counts, 80), "Joint #4 of 7 today");
});

test("a distribution must match the current day and contain 21 valid counts", () => {
  const date = "2026-12-26";
  const counts = emptyCounts();

  assert.equal(validDistribution({ date, counts }, date, 0), false);
  counts[0] = 1;
  assert.equal(validDistribution({ date, counts }, date, 0), true);
  assert.equal(validDistribution({ date, counts }, "2026-12-27", 0), false);
  assert.equal(validDistribution({ date, counts: [1, 2] }, date, 0), false);

  for (const invalid of [-1, 1.5, "2", null]) {
    const malformed: unknown[] = [...counts];

    malformed[4] = invalid;
    assert.equal(validDistribution({ date, counts: malformed }, date, 0), false);
  }
});

test("a submission needs a random receipt and enough guesses for all manual placements", () => {
  const result = { date: "2026-12-26", guesses: 6, timeouts: 1, submissionId: crypto.randomUUID() };

  assert.ok(validSubmission(result));
  assert.ok(!validSubmission({ ...result, timeouts: 0 }));
  assert.ok(!validSubmission({ ...result, guesses: 6.1 }));
  assert.ok(!validSubmission({ ...result, submissionId: "someone@example.com" }));
});
