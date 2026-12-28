import assert from "node:assert/strict";
import test from "node:test";
import { dailyPuzzle } from "../src/game/schedule.ts";
import { firstGuesses, type Turn } from "../src/game/score.ts";
import { validSubmission } from "../src/game/validateScore.ts";
import { emptyGapCounts, validGapCounts } from "../src/scores/distribution.ts";
import { firstGuessStats } from "../src/scores/firstGuesses.ts";

const puzzle = await dailyPuzzle("2026-12-28");
const turns: Turn[] = puzzle.lineup.map(() => ({ guesses: 1, timedOut: false }));

test("only complete, possible first choices are sent, excluding the opener and skipped guesses", () => {
  assert.equal(firstGuesses(turns), undefined);
  const detail = turns.map((turn, i) => ({ ...turn, firstGap: i }));

  assert.deepEqual(firstGuesses(detail), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(firstGuesses(detail.with(3, { guesses: 0, timedOut: true, firstGap: 0 })), [
    1,
    2,
    null,
    4,
    5,
    6,
  ]);
  assert.deepEqual(
    firstGuesses(detail.with(3, { guesses: 1, timedOut: true, firstGap: 0 })),
    [1, 2, 0, 4, 5, 6]
  );
  const result = { date: puzzle.date, guesses: 7, timeouts: 0, submissionId: crypto.randomUUID() };

  assert.ok(validSubmission({ ...result, firstGuesses: firstGuesses(detail) }));

  for (const invalid of [
    [],
    null,
    {},
    "00",
    [0, 0],
    [2, 2, 3, 4, 5, 6],
    [0, -1, 0, 0, 0, 0],
    [0, 1.5, 1, 1, 1, 1],
  ]) {
    assert.ok(!validSubmission({ ...result, firstGuesses: invalid }));
  }
});

test("each turn has one count per possible position", () => {
  const rows = emptyGapCounts();

  assert.ok(validGapCounts(rows));
  assert.ok(!validGapCounts(rows.slice(1)));

  for (const invalid of [[0], [0, 1, 2], [-1, 1], [0, 1.5], [0, "1"], null]) {
    assert.ok(!validGapCounts([invalid, ...rows.slice(1)]));
  }
});

test("first guesses use the original neighbours and rank by success rate, including ties", () => {
  const counts = emptyGapCounts();

  counts[0] = [4, 6];
  counts[1] = [10, 50, 40];
  counts[5] = [0, 0, 34, 48, 0, 0, 18];
  const attempts = turns.with(6, { guesses: 2, timedOut: false });
  const [picasso, kahlo, chaplin] = firstGuessStats(puzzle, attempts, counts);

  assert.equal(picasso.personalBest, true);
  assert.equal(picasso.toughest, undefined);
  assert.deepEqual(picasso.mistake, { count: 6, position: "after Muhammad Ali" });
  assert.equal(kahlo.correct, 50);
  assert.equal(chaplin.person.name, "Charlie Chaplin");
  assert.equal(chaplin.total, 100);
  assert.equal(chaplin.correct, 34);
  assert.equal(chaplin.toughest, "Toughest today");
  assert.deepEqual(chaplin.mistake, { count: 48, position: "between Agatha Christie and Amelia Earhart" });
  counts[0] = [17, 33];
  const tied = firstGuessStats(puzzle, turns, counts);

  assert.equal(tied.filter((row) => row.toughest === "Joint toughest today").length, 2);
});

test("a lone guess or a perfect record never makes someone the toughest", () => {
  const counts = emptyGapCounts();

  assert.deepEqual(firstGuessStats(puzzle, turns, counts), []);
  counts[0] = [0, 1];
  counts[1] = [0, 5, 0];
  assert.ok(firstGuessStats(puzzle, turns, counts).every((row) => !row.toughest && !row.personalBest));
});
