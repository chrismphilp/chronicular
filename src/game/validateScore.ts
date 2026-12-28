import { isoDatePattern } from "./dates.ts";
import { Rules } from "./puzzle.ts";
import type { Completion, FirstGuesses, Submission, Turn } from "./score.ts";

export function validGuesses(value: unknown): value is FirstGuesses {
  return (
    Array.isArray(value) &&
    value.length === Rules.Figures - 1 &&
    value.every((gap, i) => gap === null || (Number.isInteger(gap) && gap >= 0 && gap <= i + 1))
  );
}

function validTurn(turn: Turn) {
  return (
    typeof turn?.timedOut === "boolean" &&
    Number.isSafeInteger(turn.guesses) &&
    turn.guesses >= 0 &&
    (turn.timedOut || turn.guesses > 0) &&
    (turn.overtime === undefined || turn.overtime === true)
  );
}

export function validTurns({ turns, guesses, timeouts, overtimes = 0 }: Completion) {
  if (!Array.isArray(turns) || turns.length !== Rules.Figures || !turns.every(validTurn)) {
    return false;
  }

  return (
    turns.reduce((sum, turn) => sum + turn.guesses, 0) === guesses &&
    turns.filter((turn) => turn.timedOut).length === timeouts &&
    turns.filter((turn) => turn.overtime).length === overtimes
  );
}

function validCount(value: unknown, maximum: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= maximum;
}

export function validCompletion(value: unknown): value is Completion {
  if (!value || typeof value !== "object") {
    return false;
  }

  const { date, guesses, timeouts, overtimes = 0 } = value as Partial<Completion>;

  // Overtime excludes the opener. It never coexists with automatic placements.
  if (
    !validCount(timeouts, Rules.Figures) ||
    !validCount(overtimes, Rules.Figures - 1) ||
    (overtimes && timeouts)
  ) {
    return false;
  }

  return (
    typeof date === "string" &&
    isoDatePattern.test(date) &&
    typeof guesses === "number" &&
    Number.isSafeInteger(guesses) &&
    guesses >= Rules.Figures - timeouts
  );
}

export function validSubmission(value: unknown): value is Submission {
  if (!validCompletion(value) || !("submissionId" in value)) {
    return false;
  }

  if ("firstGuesses" in value && !validGuesses(value.firstGuesses)) {
    return false;
  }

  return (
    typeof value.submissionId === "string" &&
    /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value.submissionId)
  );
}
