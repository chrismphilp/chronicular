import { pause, timeLeft } from "./clock.ts";
import { usesOvertime } from "./puzzle.ts";
import type { Completion } from "./score.ts";
import {
  Action,
  initialState,
  placementFeedbackId,
  RoundStatus,
  Screen,
  type GameAction,
  type GameState,
} from "./state.ts";
import { inBirthOrder } from "./timeline.ts";
import { place, play, startOvertime } from "./turn.ts";

function restore(game: GameState, result: Completion): GameState {
  if (result.date !== game.puzzle.date || game.status === RoundStatus.Finished) {
    return game;
  }

  return {
    ...initialState(game.puzzle),
    screen: Screen.Complete,
    status: RoundStatus.Finished,
    restored: true,
    timeline: inBirthOrder(game.puzzle.lineup),
    turns: result.turns ?? [],
    guesses: result.guesses,
    timeouts: result.timeouts,
    overtimes: result.overtimes ?? 0,
  };
}

function openGame(game: GameState, now: number): GameState {
  if (game.screen !== Screen.Landing) {
    return game;
  }

  if (game.status === RoundStatus.Finished) {
    return { ...game, screen: Screen.Complete, miss: undefined };
  }

  return play(game, now);
}

export function gameReducer(game: GameState, action: GameAction & { at: number }): GameState {
  if (action.type === Action.ClearPlacement) {
    if (placementFeedbackId(game) !== action.id) {
      return game;
    }

    return { ...game, highlight: undefined, miss: undefined };
  }

  if (action.type === Action.NewDay) {
    if (action.puzzle.date <= game.puzzle.date) {
      return game;
    }

    return initialState(action.puzzle);
  }

  if (game.status === RoundStatus.Waiting) {
    return game;
  }

  if (action.type === Action.Midnight) {
    return { ...initialState(game.puzzle), status: RoundStatus.Waiting };
  }

  const now = action.at;

  // A drop can reach us before the browser fires its timer. Never apply a late
  // drop to the next figure after an automatic placement on an older puzzle.
  if (game.clock.deadline !== undefined && timeLeft(game.clock, now) === 0) {
    if (usesOvertime(game.puzzle.date)) {
      game = startOvertime(game);
    } else {
      game = place(game, now);

      if (action.type === Action.Place) {
        return game;
      }
    }
  }

  switch (action.type) {
    case Action.Play:
      return openGame(game, now);
    case Action.Pause:
      return { ...game, clock: pause(game.clock, now) };
    case Action.Resume:
      if (game.screen !== Screen.Playing) {
        return game;
      }

      return play(game, now);
    case Action.Expire:
      return game;
    case Action.Home:
      return { ...game, screen: Screen.Landing, clock: pause(game.clock, now), highlight: undefined };
    case Action.Restore:
      return restore(game, action.result);
    case Action.Place:
      return place(game, now, action.gap);
  }
}
