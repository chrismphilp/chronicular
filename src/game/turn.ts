import { freshClock, inOvertime, resume, type TurnClock } from "./clock.ts";
import type { Turn } from "./score.ts";
import { missedGapsFor, RoundStatus, Screen, type GameState } from "./state.ts";
import { birthPosition } from "./timeline.ts";

export function play(game: GameState, now: number): GameState {
  let clock: TurnClock = { ...game.clock, untimed: true };

  if (game.timeline.length) {
    clock = resume(game.clock, now);
  }

  return { ...game, screen: Screen.Playing, status: RoundStatus.Started, clock };
}

export function startOvertime(game: GameState): GameState {
  return {
    ...game,
    clock: { remainingMs: 0, untimed: true },
    overtimes: game.overtimes + 1,
    miss: { timedOut: true },
    highlight: undefined,
  };
}

// The recap follows play order, even when the figure goes at the start.
function turnSummary(game: GameState, guesses: number, gap?: number): Turn {
  const previousGuesses = game.turns.reduce((total, turn) => total + turn.guesses, 0);
  const turn: Turn = { guesses: guesses - previousGuesses, timedOut: gap === undefined };
  const firstGap = missedGapsFor(game)[0] ?? gap;

  if (game.timeline.length && firstGap !== undefined) {
    turn.firstGap = firstGap;
  }

  if (inOvertime(game.clock)) {
    turn.overtime = true;
  }

  return turn;
}

function finishTurn(game: GameState, position: number, now: number, gap?: number): GameState {
  const figure = game.puzzle.lineup[game.timeline.length];
  const timeline = game.timeline.toSpliced(position, 0, figure);
  const next: GameState = {
    ...game,
    timeline,
    highlight: undefined,
    missedGaps: [],
    clock: freshClock(),
  };

  if (gap === undefined) {
    next.timeouts++;
    next.miss = { timedOut: true };
  } else {
    next.guesses++;
    next.miss = undefined;
    next.highlight = figure;
  }

  next.turns = [...game.turns, turnSummary(game, next.guesses, gap)];

  if (timeline.length === game.puzzle.lineup.length) {
    return { ...next, screen: Screen.Complete, status: RoundStatus.Finished };
  }

  return play(next, now);
}

// Only puzzles before overtime can supply a position without a guess.
export function place(game: GameState, now: number, gap?: number): GameState {
  const { clock, timeline, puzzle } = game;
  const figure = puzzle.lineup[timeline.length];

  if (!figure || (!clock.untimed && clock.deadline === undefined)) {
    return game;
  }

  const position = birthPosition(timeline, figure);

  if (gap === undefined) {
    return finishTurn(game, position, now);
  }

  const missedGaps = missedGapsFor(game);

  if (!Number.isInteger(gap) || gap < 0 || gap > timeline.length || missedGaps.includes(gap)) {
    return game;
  }

  if (gap !== position) {
    return {
      ...game,
      guesses: game.guesses + 1,
      missedGaps: [...missedGaps, gap],
      miss: { gap },
      highlight: undefined,
    };
  }

  return finishTurn(game, position, now, gap);
}
