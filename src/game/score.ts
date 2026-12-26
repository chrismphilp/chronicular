import { Rules } from "./puzzle.ts";

export type Turn = { guesses: number; timedOut: boolean };

export type Completion = {
  date: string;
  guesses: number;
  timeouts: number;
  // Only saved locally. Older completions have totals alone.
  turns?: Turn[];
};

export type Submission = Completion & { submissionId: string };

export function pointsFor({ guesses, timeouts }: Pick<Completion, "guesses" | "timeouts">, placed: number) {
  const correctGuesses = placed - timeouts;
  const misses = guesses - correctGuesses + timeouts;
  return Math.max(0, Rules.MaxScore - misses * Rules.MissCost);
}

export function validCompletion(value: unknown): value is Completion {
  if (!value || typeof value !== "object") return false;
  const { date, guesses, timeouts } = value as Partial<Completion>;

  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && typeof timeouts === "number" && Number.isInteger(timeouts)
    && timeouts >= 0 && timeouts <= Rules.Figures
    && typeof guesses === "number" && Number.isSafeInteger(guesses)
    && guesses >= Rules.Figures - timeouts;
}

export function validSubmission(value: unknown): value is Submission {
  if (!validCompletion(value) || !("submissionId" in value)) return false;
  return typeof value.submissionId === "string"
    && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value.submissionId);
}
