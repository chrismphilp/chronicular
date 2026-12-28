import { useCallback, useEffect, useLayoutEffect, useReducer } from "react";
import { collect } from "@/collection/library";
import { readCompletion, watchCompletion } from "./completion";
import { recordScore } from "./history";
import type { Puzzle } from "./puzzle";
import { scheduleRollover } from "./rollover";
import { gameReducer } from "./reducer";
import { Action, initialState, RoundStatus, type GameAction } from "./state";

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
      onMidnight: () => {
        // Midnight can interrupt a restore before its images arrive.
        delete document.documentElement.dataset.restoring;
        dispatch({ type: Action.Midnight });
      },
      onNewDay: (next) => dispatch({ type: Action.NewDay, puzzle: next }),
    });
  }, [date, dispatch]);

  useLayoutEffect(() => {
    if (!canRestore) {
      return;
    }

    const result = readCompletion();

    // Carry forward the last result from before score history was added.
    if (result && result.date < date) {
      recordScore(result);
      collect(result);
    }

    if (result?.date === date) {
      dispatch({ type: Action.Restore, result });

      return;
    }

    // A stale or malformed save must not leave the title hidden.
    delete document.documentElement.dataset.restoring;

    return watchCompletion((result) => dispatch({ type: Action.Restore, result }));
  }, [date, dispatch, canRestore]);

  return { game, dispatch };
}
