import assert from "node:assert/strict";
import test from "node:test";
import { inOvertime, timeLeft } from "../src/game/clock.ts";
import { figures } from "../src/game/figures.ts";
import { gameReducer } from "../src/game/reducer.ts";
import { Action, initialState, RoundStatus, score, Screen } from "../src/game/state.ts";

const game = initialState({ date: "2026-12-24", lineup: [figures[1], figures[0], figures[2]] });
const playing = gameReducer(game, { type: Action.Play, at: 1000 });
const second = gameReducer(playing, { type: Action.Place, gap: 0, at: 1000 });

test("the first placement is untimed but still blocked by help and home", () => {
  assert.equal(playing.clock.deadline, undefined);
  assert.equal(gameReducer(playing, { type: Action.Expire, at: 120_000 }), playing);

  for (const type of [Action.Pause, Action.Home] as const) {
    const paused = gameReducer(playing, { type, at: 120_000 });

    assert.equal(gameReducer(paused, { type: Action.Place, gap: 0, at: 130_000 }), paused);
  }

  const home = gameReducer(playing, { type: Action.Home, at: 150_000 });
  const resumed = gameReducer(home, { type: Action.Play, at: 200_000 });
  const placed = gameReducer(resumed, { type: Action.Place, gap: 0, at: 300_000 });

  assert.equal(placed.clock.deadline, 330_000);
  assert.equal(placed.timeouts, 0);
  assert.equal(score(placed), 100);
});

test("a correct placement restarts the clock and a wrong guess keeps its deadline", () => {
  const third = gameReducer(second, { type: Action.Place, gap: 0, at: 25_000 });

  assert.equal(third.clock.deadline, 55_000);
  const retry = gameReducer(third, { type: Action.Place, gap: 1, at: 48_000 });

  assert.equal(timeLeft(retry.clock, 48_000), 7000);
  const expired = gameReducer(retry, { type: Action.Expire, at: 55_000 });

  assert.equal(expired.screen, Screen.Complete);
  assert.equal(expired.clock.deadline, undefined);
  assert.equal(expired.timeouts, 1);
  assert.equal(score(expired), 90);
  assert.deepEqual(expired.timeline, figures.slice(0, 3));
  assert.equal(gameReducer(expired, { type: Action.Expire, at: 99_000 }), expired);
  assert.equal(gameReducer(expired, { type: Action.Play, at: 100_000 }), expired);
  assert.equal(gameReducer(expired, { type: Action.Resume, at: 100_000 }), expired);
});

test("a timeout reopens every gap for the next figure", () => {
  const miss = gameReducer(second, { type: Action.Place, gap: 1, at: 2000 });

  assert.deepEqual(miss.missedGaps, [1]);
  const next = gameReducer(miss, { type: Action.Expire, at: 31_000 });

  assert.deepEqual(next.missedGaps, []);
  assert.equal(next.miss?.timedOut, true);
  const retry = gameReducer(next, { type: Action.Place, gap: 1, at: 32_000 });

  assert.equal(retry.guesses, next.guesses + 1);
});

test("help and home preserve a partly used timed turn", () => {
  const paused = gameReducer(second, { type: Action.Pause, at: 13_456 });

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
  const late = gameReducer(second, { type: Action.Place, gap: 0, at: 31_000 });

  assert.equal(late.timeouts, 1);
  assert.equal(late.guesses, 1);
  assert.equal(late.miss?.timedOut, true);
  assert.equal(score(late), 95);
  assert.equal(late.timeline.length, 2);
  assert.equal(late.clock.deadline, 61_000);
  assert.equal(gameReducer(late, { type: Action.Expire, at: 31_001 }), late);
  const complete = gameReducer(late, { type: Action.Place, gap: 2, at: 60_999 });

  assert.equal(complete.screen, Screen.Complete);
  assert.equal(score(complete), 95);
});

const overtimeDay = { ...game.puzzle, date: "2026-12-28" };
const timed = { ...second, puzzle: overtimeDay };

test("overtime keeps the same figure and blocked gaps and only charges once", () => {
  const third = gameReducer(timed, { type: Action.Place, gap: 0, at: 2000 });
  const missed = gameReducer(third, { type: Action.Place, gap: 0, at: 3000 });
  const overtime = gameReducer(missed, { type: Action.Expire, at: 32_000 });

  assert.ok(inOvertime(overtime.clock));
  assert.equal(overtime.clock.deadline, undefined);
  assert.equal(overtime.screen, Screen.Playing);
  assert.equal(overtime.timeline, third.timeline);
  assert.equal(overtime.turns, third.turns);
  assert.equal(overtime.overtimes, 1);
  assert.equal(overtime.timeouts, 0);
  assert.equal(score(overtime), 90);
  assert.equal(gameReducer(overtime, { type: Action.Expire, at: 90_000 }), overtime);
  assert.equal(gameReducer(overtime, { type: Action.Place, gap: 0, at: 91_000 }), overtime);
  const retry = gameReducer(overtime, { type: Action.Place, gap: 1, at: 95_000 });

  assert.deepEqual(retry.missedGaps, [0, 1]);
  assert.equal(score(retry), 85);
  const finished = gameReducer(retry, { type: Action.Place, gap: 2, at: 240_000 });

  assert.equal(finished.screen, Screen.Complete);
  assert.deepEqual(finished.turns.at(-1), { guesses: 3, firstGap: 0, timedOut: false, overtime: true });
  assert.equal(finished.highlight, figures[2]);
  assert.equal(score(finished), 85);
});

test("overtime survives help and home, then a correct guess starts a fresh timed turn", () => {
  let current = gameReducer(timed, { type: Action.Expire, at: 31_000 });

  for (const [stop, restart] of [
    [Action.Pause, Action.Resume],
    [Action.Home, Action.Play],
  ] as const) {
    const paused = gameReducer(current, { type: stop, at: 45_000 });

    assert.equal(gameReducer(paused, { type: Action.Place, gap: 0, at: 46_000 }), paused);
    current = gameReducer(paused, { type: restart, at: 60_000 });
    assert.ok(inOvertime(current.clock));
    assert.equal(current.clock.deadline, undefined);
    assert.equal(score(current), 95);
  }

  const next = gameReducer(current, { type: Action.Place, gap: 0, at: 120_000 });

  assert.equal(next.clock.deadline, 150_000);
  assert.equal(next.miss, undefined);
  assert.deepEqual(next.missedGaps, []);
  assert.equal(score(next), 95);
  assert.equal(score(gameReducer(next, { type: Action.Expire, at: 150_000 })), 90);
});

test("a drop on the deadline counts for the current figure after one overtime penalty", () => {
  const hit = gameReducer(timed, { type: Action.Place, gap: 0, at: 31_000 });

  assert.equal(hit.guesses, 2);
  assert.equal(hit.overtimes, 1);
  assert.equal(hit.clock.deadline, 61_000);
  assert.equal(hit.timeline.length, 2);
  assert.equal(score(hit), 95);
  assert.equal(gameReducer(hit, { type: Action.Expire, at: 31_001 }), hit);
  const miss = gameReducer(timed, { type: Action.Place, gap: 1, at: 31_001 });

  assert.equal(miss.timeline.length, 1);
  assert.ok(inOvertime(miss.clock));
  assert.equal(score(miss), 90);
});
