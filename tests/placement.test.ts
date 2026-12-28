import assert from "node:assert/strict";
import test from "node:test";
import { Placement } from "../src/art/sprites.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";
import { gameReducer } from "../src/game/reducer.ts";
import { Action, initialState } from "../src/game/state.ts";
import { placementFor } from "../src/play/placement.ts";

test("an automatic insertion on an older puzzle leaves only the player's figure posed", async () => {
  const puzzle = await dailyPuzzle("2026-12-27");
  const [first, second] = puzzle.lineup;
  const started = gameReducer(initialState(puzzle), { type: Action.Play, at: 0 });
  const placed = gameReducer(started, { type: Action.Place, gap: 0, at: 0 });

  assert.equal(placementFor(placed, first), Placement.Play);

  const expired = gameReducer(placed, { type: Action.Expire, at: 30_001 });

  assert.equal(expired.timeline.length, 2);
  assert.equal(placementFor(expired, first), Placement.Hold);
  assert.equal(placementFor(expired, second), undefined);
});
