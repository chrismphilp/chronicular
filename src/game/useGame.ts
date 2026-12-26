import { useCallback, useEffect, useLayoutEffect, useReducer } from "react";
import { watchCompletion } from "./completion";
import type { Puzzle } from "./puzzle";
import { scheduleRollover } from "./rollover";
import { Action, gameReducer, initialState, RoundStatus, type GameAction } from "./state";

export function useGame(puzzle: Puzzle) {
  const [game, send] = useReducer(gameReducer, puzzle, initialState);
  const dispatch = useCallback((action: GameAction) => {
    send({ ...action, at: performance.now() });
  }, []);
  const date = game.puzzle.date;
  const { status } = game;
  const canRestore = status === RoundStatus.Ready || status === RoundStatus.Started;

  useEffect(() => {
    return scheduleRollover(date, {
      onMidnight: () => dispatch({ type: Action.Midnight }),
      onNewDay: (next) => dispatch({ type: Action.NewDay, puzzle: next }),
    });
  }, [date, dispatch]);

  useLayoutEffect(() => {
    if (!canRestore) return;
    const unsubscribe = watchCompletion((result) => dispatch({ type: Action.Restore, result }));
    delete document.documentElement.dataset.restoring;
    return unsubscribe;
  }, [date, dispatch, canRestore]);

  return { game, dispatch };
}
