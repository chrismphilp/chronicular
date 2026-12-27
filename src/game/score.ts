import { Rules } from "./puzzle.ts";

export type Turn = { guesses: number; timedOut: boolean; overtime?: true };

export type Completion = {
  date: string;
  guesses: number;
  // Timeouts were automatic placements. Overtime still requires a correct guess.
  timeouts: number;
  overtimes?: number;
  // Only saved locally. Older completions have totals alone.
  turns?: Turn[];
};

export type Submission = Completion & { submissionId: string };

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
  return typeof value.submissionId === "string"
    && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value.submissionId);
}
