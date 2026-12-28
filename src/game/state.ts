import { freshClock, type TurnClock } from "./clock.ts";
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

type Miss = { gap: number; timedOut?: never } | { timedOut: true; gap?: never };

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
  restored: boolean;
  puzzle: Puzzle;
  timeline: Figure[];
  turns: Turn[];
  guesses: number;
  timeouts: number;
  overtimes: number;
  clock: TurnClock;
  missedGaps?: readonly number[];
  miss?: Miss;
  highlight?: Figure;
};

export function initialState(puzzle: Puzzle): GameState {
  return {
    puzzle,
    screen: Screen.Landing,
    status: RoundStatus.Ready,
    restored: false,
    timeline: [],
    turns: [],
    guesses: 0,
    timeouts: 0,
    overtimes: 0,
    clock: freshClock(),
    missedGaps: [],
  };
}

export function score(game: GameState): number {
  return pointsFor(game, game.timeline.length);
}

// An older game still in memory may only know the last position tried.
export function missedGapsFor({ missedGaps, miss }: GameState): readonly number[] {
  if (Array.isArray(missedGaps)) {
    return missedGaps;
  }

  if (miss?.gap === undefined) {
    return [];
  }

  return [miss.gap];
}

// A final timeout also raises the flag, without rewarding an automatic placement.
export function placementFeedbackId(game: GameState) {
  if (game.screen === Screen.Complete && game.miss?.timedOut) {
    return game.puzzle.lineup.at(-1)?.id;
  }

  return game.highlight?.id;
}
