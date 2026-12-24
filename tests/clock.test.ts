import assert from "node:assert/strict";
import test from "node:test";
import { timeLeft } from "../src/game/clock.ts";
import { figures } from "../src/game/figures.ts";
import { Action, gameReducer, Hint, initialState, RoundStatus, score, Screen } from "../src/game/state.ts";

const game = initialState({ date: "2026-12-24", lineup: [figures[1], figures[0]] });
const playing = gameReducer(game, { type: Action.Play, at: 1000 });

test("a correct placement restarts the clock and a wrong guess keeps its deadline", () => {
  assert.equal(game.clock.deadline, undefined);
  assert.equal(playing.clock.deadline, 31_000);
  const second = gameReducer(playing, { type: Action.Place, gap: 0, at: 25_000 });
  assert.equal(second.clock.deadline, 55_000);
  const retry = gameReducer(second, { type: Action.Place, gap: 1, at: 48_000 });
  assert.equal(timeLeft(retry.clock, 48_000), 7000);
  const expired = gameReducer(retry, { type: Action.Expire, at: 55_000 });
  assert.equal(expired.screen, Screen.Complete);
  assert.equal(expired.clock.deadline, undefined);
  assert.equal(expired.timeouts, 1);
  assert.equal(score(expired), 90);
  assert.deepEqual(expired.timeline, figures.slice(0, 2));
  assert.equal(gameReducer(expired, { type: Action.Expire, at: 99_000 }), expired);
  assert.equal(gameReducer(expired, { type: Action.Play, at: 100_000 }), expired);
  assert.equal(gameReducer(expired, { type: Action.Resume, at: 100_000 }), expired);
});

test("help and home preserve even a partly used first turn", () => {
  const paused = gameReducer(playing, { type: Action.Pause, at: 13_456 });
  assert.equal(timeLeft(paused.clock, 90_000), 17_544);
  assert.equal(gameReducer(paused, { type: Action.Place, gap: 0, at: 80_000 }), paused);
  const resumed = gameReducer(paused, { type: Action.Resume, at: 90_000 });
  assert.equal(resumed.clock.deadline, 107_544);
  const home = gameReducer(resumed, { type: Action.Home, at: 97_544 });
  assert.equal(home.status, RoundStatus.Started);
  assert.equal(home.clock.deadline, undefined);
  assert.equal(gameReducer(home, { type: Action.Play, at: 300_000 }).clock.deadline, 310_000);
});

test("a late drop counts as one timeout even when the timer callback is delayed", () => {
  const late = gameReducer(playing, { type: Action.Place, gap: 0, at: 31_000 });
  assert.equal(late.timeouts, 1);
  assert.equal(late.guesses, 0);
  assert.equal(late.miss?.hint, Hint.Timeout);
  assert.equal(score(late), 95);
  assert.equal(late.timeline.length, 1);
  assert.equal(late.clock.deadline, 61_000);
  assert.equal(gameReducer(late, { type: Action.Expire, at: 31_001 }), late);
  const complete = gameReducer(late, { type: Action.Place, gap: 0, at: 60_999 });
  assert.equal(complete.screen, Screen.Complete);
  assert.equal(score(complete), 95);
});
