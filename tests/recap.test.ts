import assert from "node:assert/strict";
import test from "node:test";
import { closeBirths } from "../src/game/dates.ts";
import { recap } from "../src/game/recap.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";
import { initialState } from "../src/game/state.ts";

const puzzle = await dailyPuzzle("2026-12-27");
const game = initialState(puzzle);

test("the recap counts people independently of mistakes, including guesses before timeouts", () => {
  const turns = puzzle.lineup.map(() => ({ guesses: 1, timedOut: false }));

  assert.equal(recap({ ...game, guesses: 7, turns }), "All seven on the first try!");
  turns[3].guesses = 3;
  assert.equal(recap({ ...game, guesses: 9, turns }), "6 on the first try · 2 misses");
  turns[3].timedOut = true;
  assert.equal(
    recap({ ...game, guesses: 9, timeouts: 1, turns }),
    "6 on the first try · 3 misses · 1 timed out"
  );
  assert.equal(recap({ ...game, guesses: 9 }), "7 figures in 9 guesses");
});

test("results highlight only the closest pair within three years", () => {
  const ordered = puzzle.lineup.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);

  assert.equal(closeBirths(ordered), "Christopher Columbus was born one year before Leonardo da Vinci.");
  assert.equal(closeBirths(ordered.slice(-2)), undefined);
});
