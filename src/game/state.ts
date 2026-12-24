import type { Figure } from "./figures.ts";
import { Rules, type Puzzle } from "./puzzle.ts";

export enum Screen {
  Landing = "landing",
  Playing = "playing",
  Complete = "complete",
}

export enum Action {
  Play = "play",
  Place = "place",
  Home = "home",
  NewDay = "newDay",
  Replay = "replay",
}

export enum Hint {
  Earlier = "Try earlier",
  Later = "Try later",
}

export type GameAction =
  | { type: Action.Play }
  | { type: Action.Place; gap: number }
  | { type: Action.Home }
  | { type: Action.NewDay; puzzle: Puzzle }
  | { type: Action.Replay };

export type GameState = {
  screen: Screen;
  puzzle: Puzzle;
  timeline: Figure[];
  guesses: number;
  miss?: { gap: number; hint: Hint };
};

export function initialState(puzzle: Puzzle): GameState {
  return { puzzle, screen: Screen.Landing, timeline: [], guesses: 0 };
}

export function score({ guesses, timeline }: GameState): number {
  const mistakes = guesses - timeline.length;
  return Math.max(0, Rules.MaxScore - mistakes * Rules.MissCost);
}

function place(game: GameState, gap: number): GameState {
  const { timeline, puzzle, screen } = game;
  const figure = puzzle.lineup[timeline.length];
  if (screen !== Screen.Playing || !figure || gap < 0 || gap > timeline.length) {
    return game;
  }

  const correctGap = timeline.filter((other) => other.year < figure.year).length;
  const guesses = game.guesses + 1;
  if (gap !== correctGap) {
    let hint = Hint.Earlier;
    if (gap < correctGap) hint = Hint.Later;
    return { ...game, guesses, miss: { gap, hint } };
  }

  const ordered = timeline.toSpliced(gap, 0, figure);
  let nextScreen = Screen.Playing;
  if (ordered.length === puzzle.lineup.length) nextScreen = Screen.Complete;
  return { ...game, screen: nextScreen, timeline: ordered, guesses, miss: undefined };
}

export function gameReducer(game: GameState, action: GameAction): GameState {
  switch (action.type) {
    case Action.Play:
      if (game.screen !== Screen.Landing) return game;
      return { ...game, screen: Screen.Playing };
    case Action.Home:
      if (game.screen === Screen.Complete) return initialState(game.puzzle);
      return { ...game, screen: Screen.Landing };
    case Action.NewDay:
      if (game.screen !== Screen.Landing || game.guesses > 0) return game;
      return initialState(action.puzzle);
    case Action.Replay:
      return { ...initialState(game.puzzle), screen: Screen.Playing };
    case Action.Place:
      return place(game, action.gap);
  }
}
