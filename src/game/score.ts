import { Rules } from "./puzzle.ts";
import { validGuesses } from "./validateScore.ts";

export type Turn = { guesses: number; timedOut: boolean; overtime?: true; firstGap?: number };

export type Completion = {
  date: string;
  guesses: number;
  // Timeouts were automatic placements. Overtime still requires a correct guess.
  timeouts: number;
  overtimes?: number;
  // The full recap stays local. Older completions have totals alone.
  turns?: Turn[];
};

// The opener has no choice. Null means the timer placed a figure before any guess.
export type FirstGuesses = (number | null)[];
export type Submission = Completion & { submissionId: string; firstGuesses?: FirstGuesses };

export function firstTry(turn: Turn) {
  return turn.guesses === 1 && !turn.timedOut && !turn.overtime;
}

export function firstGuesses(turns?: Turn[]) {
  if (turns?.length !== Rules.Figures) {
    return;
  }

  // Never reconstruct a player's first choice from a final score or a retry.
  const choices = turns.slice(1).map((turn) => {
    if (turn.timedOut && !turn.guesses) {
      return null;
    }

    return turn.firstGap;
  });

  if (validGuesses(choices)) {
    return choices;
  }
}

// The scores Worker counts each extra attempt as one penalty. Keep actual
// guesses separate on the device so the recap can distinguish misses from overtime.
export function scoredAttempts({ guesses, overtimes = 0 }: Pick<Completion, "guesses" | "overtimes">) {
  return guesses + overtimes;
}

export function pointsFor(result: Pick<Completion, "guesses" | "timeouts" | "overtimes">, placed: number) {
  const correctGuesses = placed - result.timeouts;
  const misses = scoredAttempts(result) - correctGuesses + result.timeouts;

  return Math.max(0, Rules.MaxScore - misses * Rules.MissCost);
}
