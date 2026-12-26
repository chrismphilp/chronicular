import { freshClock, pause, resume, timeLeft, type TurnClock } from "./clock.ts";
import { pointsFor, type Completion, type Turn } from "./score.ts";
import type { Figure } from "./figures.ts";
import type { Puzzle } from "./puzzle.ts";

export enum Screen {
  Landing = "landing",
  Playing = "playing",
  Complete = "complete",
}

// Going home changes the screen, but keeps the day's progress.
export enum RoundStatus {
  Ready = "ready",
  Started = "started",
  Finished = "finished",
  Waiting = "waiting",
}

export enum Action {
  Play = "play",
  Place = "place",
  Home = "home",
  Midnight = "midnight",
  NewDay = "newDay",
  Restore = "restore",
  Pause = "pause",
  Resume = "resume",
  Expire = "expire",
  ClearPlacement = "clearPlacement",
}

export enum Hint {
  Earlier = "Earlier than",
  Later = "Later than",
  Timeout = "Time’s up",
}

type Miss =
  | { hint: Hint.Timeout; gap?: never; range?: never }
  | { hint: Hint.Earlier | Hint.Later; gap: number; range: { first: number; last: number } };

export type GameAction =
  | { type: Action.Play | Action.Home | Action.Midnight }
  | { type: Action.Pause | Action.Resume | Action.Expire }
  | { type: Action.Place; gap: number }
  | { type: Action.ClearPlacement; id: string }
  | { type: Action.Restore; result: Completion }
  | { type: Action.NewDay; puzzle: Puzzle };

export type GameState = {
  screen: Screen;
  status: RoundStatus;
  puzzle: Puzzle;
  timeline: Figure[];
  turns: Turn[];
  guesses: number;
  timeouts: number;
  clock: TurnClock;
  miss?: Miss;
  highlight?: Figure;
};

export function initialState(puzzle: Puzzle): GameState {
  return {
    puzzle,
    screen: Screen.Landing,
    status: RoundStatus.Ready,
    timeline: [],
    turns: [],
    guesses: 0,
    timeouts: 0,
    clock: freshClock(),
  };
}

export function score(game: GameState): number {
  return pointsFor(game, game.timeline.length);
}

export function remainingGaps({ timeline, miss }: GameState) {
  return miss?.range ?? { first: 0, last: timeline.length };
}

// A final timeout also raises the flag, without rewarding an automatic placement.
export function placementFeedbackId(game: GameState) {
  if (game.screen === Screen.Complete && game.miss?.hint === Hint.Timeout) return game.puzzle.lineup.at(-1)?.id;
  return game.highlight?.id;
}

function play(game: GameState, now: number): GameState {
  let clock: TurnClock = { ...game.clock, untimed: true };
  if (game.timeline.length) clock = resume(game.clock, now);
  return { ...game, screen: Screen.Playing, status: RoundStatus.Started, clock };
}

// Only a timeout supplies the correct position without a player guess.
function place(game: GameState, now: number, gap?: number): GameState {
  const { timeline, puzzle } = game;
  const figure = puzzle.lineup[timeline.length];
  if (!figure || (!game.clock.untimed && game.clock.deadline === undefined)) return game;
  const position = timeline.filter((other) => other.year < figure.year).length;
  const next: GameState = { ...game, highlight: undefined };

  if (gap === undefined) {
    next.timeouts++;
    next.miss = { hint: Hint.Timeout };
  } else {
    const { first, last } = remainingGaps(game);
    if (!Number.isInteger(gap) || gap < first || gap > last) return game;
    next.guesses++;
    if (gap < position) {
      next.miss = { gap, hint: Hint.Later, range: { first: gap + 1, last } };
      return next;
    }
    if (gap > position) {
      next.miss = { gap, hint: Hint.Earlier, range: { first, last: gap - 1 } };
      return next;
    }
    next.miss = undefined;
    next.highlight = figure;
  }

  // The share row follows play order, even when a figure goes at the start.
  const previousGuesses = game.turns.reduce((total, turn) => total + turn.guesses, 0);
  next.turns = [...game.turns, { guesses: next.guesses - previousGuesses, timedOut: gap === undefined }];
  next.timeline = timeline.toSpliced(position, 0, figure);
  next.clock = freshClock();
  if (next.timeline.length === puzzle.lineup.length) {
    next.screen = Screen.Complete;
    next.status = RoundStatus.Finished;
    return next;
  }
  return play(next, now);
}

export function gameReducer(game: GameState, action: GameAction & { at: number }): GameState {
  if (action.type === Action.ClearPlacement) {
    if (placementFeedbackId(game) !== action.id) return game;
    return { ...game, highlight: undefined, miss: undefined };
  }
  if (action.type === Action.NewDay) {
    if (action.puzzle.date <= game.puzzle.date) return game;
    return initialState(action.puzzle);
  }
  if (game.status === RoundStatus.Waiting) return game;
  if (action.type === Action.Midnight) {
    return { ...initialState(game.puzzle), status: RoundStatus.Waiting };
  }

  const now = action.at;
  // A delayed browser timer must not allow a late drop to count for either turn.
  if (timeLeft(game.clock, now) === 0) {
    game = place(game, now);
    if (action.type === Action.Place) return game;
  }
  switch (action.type) {
    case Action.Play:
      if (game.screen !== Screen.Landing) return game;
      if (game.status === RoundStatus.Finished) return { ...game, screen: Screen.Complete, miss: undefined };
      return play(game, now);
    case Action.Pause:
      return { ...game, clock: pause(game.clock, now) };
    case Action.Resume:
      if (game.screen !== Screen.Playing) return game;
      return play(game, now);
    case Action.Expire:
      return game;
    case Action.Home:
      return { ...game, screen: Screen.Landing, clock: pause(game.clock, now), highlight: undefined };
    case Action.Restore: {
      const { date, guesses, timeouts } = action.result;
      if (date !== game.puzzle.date || game.status === RoundStatus.Finished) return game;
      return {
        ...initialState(game.puzzle),
        screen: Screen.Complete,
        status: RoundStatus.Finished,
        timeline: game.puzzle.lineup.toSorted((a, b) => a.year - b.year),
        turns: action.result.turns ?? [],
        guesses,
        timeouts,
      };
    }
    case Action.Place:
      return place(game, now, action.gap);
  }
}
