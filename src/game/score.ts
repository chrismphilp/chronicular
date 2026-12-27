import { Rules } from "./puzzle.ts";

export type Turn = { guesses: number; timedOut: boolean; overtime?: true; firstGap?: number };

export function firstTry(turn: Turn) {
  return turn.guesses === 1 && !turn.timedOut && !turn.overtime;
}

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
type FirstGuesses = (number | null)[];
export type Submission = Completion & { submissionId: string; firstGuesses?: FirstGuesses };

function validGuesses(value: unknown): value is FirstGuesses {
  return Array.isArray(value) && value.length === Rules.Figures - 1
    && value.every((gap, i) => gap === null || (Number.isInteger(gap) && gap >= 0 && gap <= i + 1));
}

export function firstGuesses(turns?: Turn[]) {
  if (turns?.length !== Rules.Figures) return;
  // Never reconstruct a player's first choice from a final score or a retry.
  const choices = turns.slice(1).map((turn) => {
    if (turn.timedOut && !turn.guesses) return null;
    return turn.firstGap;
  });
  if (validGuesses(choices)) return choices;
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

export function validCompletion(value: unknown): value is Completion {
  if (!value || typeof value !== "object") return false;
  const { date, guesses, timeouts, overtimes = 0 } = value as Partial<Completion>;

  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && typeof timeouts === "number" && Number.isInteger(timeouts)
    && timeouts >= 0 && timeouts <= Rules.Figures
    && Number.isInteger(overtimes) && overtimes >= 0 && overtimes < Rules.Figures
    && !(overtimes && timeouts)
    && typeof guesses === "number" && Number.isSafeInteger(guesses)
    && guesses >= Rules.Figures - timeouts;
}

export function validSubmission(value: unknown): value is Submission {
  if (!validCompletion(value) || !("submissionId" in value)) return false;
  if ("firstGuesses" in value && !validGuesses(value.firstGuesses)) return false;
  return typeof value.submissionId === "string"
    && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value.submissionId);
}
