import { useEffect, useReducer } from "react";
import { dailyPuzzle, utcDay, type Puzzle } from "./puzzle";
import { Action, gameReducer, initialState, Screen } from "./state";

export function useGame(puzzle: Puzzle) {
  const [game, dispatch] = useReducer(gameReducer, puzzle, initialState);
  const date = game.puzzle.date;

  // Roll over an idle title screen at midnight UTC. Finish an open round
  // with its original lineup even if the date changes during play.
  useEffect(() => {
    if (game.screen !== Screen.Landing || game.guesses > 0) return;
    const midnight = new Date(date);
    midnight.setUTCHours(24);
    const timer = setTimeout(() => {
      dispatch({ type: Action.NewDay, puzzle: dailyPuzzle(utcDay()) });
    }, midnight.getTime() - Date.now());
    return () => clearTimeout(timer);
  }, [date, game.guesses, game.screen]);

  return { game, dispatch };
}
