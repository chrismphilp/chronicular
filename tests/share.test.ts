import assert from "node:assert/strict";
import test from "node:test";
import { figures } from "../src/game/figures.ts";
import { recap } from "../src/game/recap.ts";
import { pointsFor, scoredAttempts } from "../src/game/score.ts";
import { validSubmission } from "../src/game/validateScore.ts";
import { formatShareText } from "../src/game/share.ts";
import { gameReducer } from "../src/game/reducer.ts";
import { Action, initialState, score } from "../src/game/state.ts";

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

  assert.equal(
    formatShareText(game),
    "📜 Chronicular · 26 December 2026\n🟩🟨🟧🟥⬜🟩🟩\n60 / 100 points\nhttps://chronicular.com"
  );
});

test("saves without turn history share the known totals", () => {
  const game = gameReducer(initialState(puzzle), {
    type: Action.Restore,
    at: 0,
    result: { date: puzzle.date, guesses: 7, timeouts: 1 },
  });

  assert.equal(
    formatShareText(game),
    "📜 Chronicular · 26 December 2026\n6 placed by you · 1 timed out\n90 / 100 points\nhttps://chronicular.com"
  );
});

test("overtime keeps actual guesses in saves and agrees with the original Worker scoring rules", () => {
  const daily = { ...puzzle, date: "2026-12-28" };
  let game = gameReducer(initialState(daily), { type: Action.Play, at: 0 });
  let at = 0;

  for (let i = 0; i < daily.lineup.length; i++) {
    if (i === 2 || i === 6) {
      at += 30_000;
      game = gameReducer(game, { type: Action.Expire, at });
    }

    if (i === 2) {
      game = gameReducer(game, { type: Action.Place, gap: 1, at });
    }

    game = gameReducer(game, { type: Action.Place, gap: 0, at });
  }

  const { guesses, timeouts, overtimes, turns } = game;
  const result = { date: daily.date, guesses, timeouts, overtimes, turns, submissionId: crypto.randomUUID() };

  assert.equal(guesses, 8);
  assert.equal(timeouts, 0);
  assert.equal(overtimes, 2);
  assert.ok(validSubmission(result));
  assert.ok(!validSubmission({ ...result, overtimes: 7 }));
  assert.ok(!validSubmission({ ...result, overtimes: -1 }));
  assert.ok(!validSubmission({ ...result, overtimes: 1.5 }));
  assert.ok(!validSubmission({ ...result, timeouts: 1 }));
  const worker = { guesses: scoredAttempts(result), timeouts };

  assert.equal(pointsFor(worker, 7), 85);
  const restored = gameReducer(initialState(daily), { type: Action.Restore, at, result });

  for (const state of [game, restored]) {
    assert.equal(score(state), 85);
    assert.equal(recap(state), "5 on the first try · 1 miss · 2 in overtime");
    assert.equal(
      formatShareText(state),
      "📜 Chronicular · 28 December 2026\n🟩🟩⬜🟩🟩🟩⬜\n85 / 100 points\nhttps://chronicular.com"
    );
  }
});
