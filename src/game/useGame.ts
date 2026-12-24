import { useCallback, useEffect, useReducer } from "react";
import { saveCompletion, watchCompletion } from "./completion";
import type { Puzzle } from "./puzzle";
import { scheduleRollover } from "./rollover";
import { Action, gameReducer, initialState, RoundStatus, type GameAction } from "./state";

export function useGame(puzzle: Puzzle) {
  const [game, send] = useReducer(gameReducer, puzzle, initialState);
  const dispatch = useCallback((action: GameAction) => {
    send({ ...action, at: performance.now() });
  }, []);
  const date = game.puzzle.date;
  const { status, guesses, timeouts } = game;
  const canRestore = status === RoundStatus.Ready || status === RoundStatus.Started;

  useEffect(() => {
    return scheduleRollover(date, {
      onMidnight: () => dispatch({ type: Action.Midnight }),
      onNewDay: (next) => dispatch({ type: Action.NewDay, puzzle: next }),
    });
  }, [date, dispatch]);

  useEffect(() => {
    if (!canRestore) return;
    return watchCompletion((result) => dispatch({ type: Action.Restore, result }));
  }, [date, dispatch, canRestore]);

  useEffect(() => {
    if (status === RoundStatus.Finished) saveCompletion({ date, guesses, timeouts });
  }, [date, status, guesses, timeouts]);

  return { game, dispatch };
}
