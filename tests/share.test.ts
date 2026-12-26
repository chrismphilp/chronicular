import assert from "node:assert/strict";
import test from "node:test";
import { figures } from "../src/game/figures.ts";
import { formatShareText } from "../src/game/share.ts";
import { Action, gameReducer, initialState } from "../src/game/state.ts";

const puzzle = { date: "2026-12-26", lineup: figures.slice(0, 7).reverse() };

test("share squares follow play order and count retries before a timeout in the score", () => {
  let game = gameReducer(initialState(puzzle), { type: Action.Play, at: 0 });
  let at = 0;
  for (const misses of [0, 1, 2, 3, 1, 0, 0]) {
    for (let gap = misses; gap > 0; gap--) {
      game = gameReducer(game, { type: Action.Place, gap, at });
    }
    if (game.timeline.length === 4) {
      at += 30_000;
      game = gameReducer(game, { type: Action.Expire, at });
    } else {
      game = gameReducer(game, { type: Action.Place, gap: 0, at });
    }
  }
  assert.equal(formatShareText(game),
    "📜 Chronicular · 26 December 2026\n🟩🟨🟧🟥⬜🟩🟩\n60 / 100 points\nhttps://chronicular.com");
});

test("saves without turn history share the known totals", () => {
  const game = gameReducer(initialState(puzzle), {
    type: Action.Restore, at: 0, result: { date: puzzle.date, guesses: 7, timeouts: 1 },
  });
  assert.equal(formatShareText(game),
    "📜 Chronicular · 26 December 2026\n6 placed by you · 1 timed out\n90 / 100 points\nhttps://chronicular.com");
});
