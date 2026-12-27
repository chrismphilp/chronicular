import { Rules } from "./puzzle.ts";
import { validCompletion, validSubmission, type Completion, type Submission } from "./score.ts";

export enum StorageKey {
  Collection = "chronicular:collection:v1",
  Completion = "chronicular:completion:v1",
  History = "chronicular:history:v1",
  Instructions = "chronicular:instructions:v1",
  Theme = "chronicular:theme:v1",
  Sound = "chronicular:sound:v1",
}

function validTurns({ turns, guesses, timeouts, overtimes = 0 }: Completion) {
  return Array.isArray(turns) && turns.length === Rules.Figures
    && turns.every((turn) => typeof turn?.timedOut === "boolean" && Number.isSafeInteger(turn.guesses)
      && turn.guesses >= 0 && (turn.timedOut || turn.guesses > 0)
      && (turn.overtime === undefined || turn.overtime === true))
    && turns.reduce((sum, turn) => sum + turn.guesses, 0) === guesses
    && turns.filter((turn) => turn.timedOut).length === timeouts
    && turns.filter((turn) => turn.overtime).length === overtimes;
}

export function readCompletion(): Completion | undefined {
  try {
    const item = localStorage.getItem(StorageKey.Completion);
    if (!item) return;
    const result: unknown = JSON.parse(item);
    if (!validCompletion(result)) return;
    // Bad optional detail must never invalidate a completed game or its receipt.
    if (!validTurns(result)) delete result.turns;
    return result;
  } catch {
    // Storage may be blocked or contain malformed JSON.
  }
}

export function saveCompletion(result: Completion): Submission {
  const previous = readCompletion();
  if (previous?.date === result.date && validSubmission(previous)) return previous;

  // Upgrade a completed game saved before daily comparisons were available.
  // HTTP previews may lack randomUUID. The local game should still lock.
  const submission = { ...result, submissionId: crypto.randomUUID?.() ?? "" };
  if (previous && previous.date > result.date) return submission;

  try {
    localStorage.setItem(StorageKey.Completion, JSON.stringify(submission));
  } catch {
    // The reducer still locks this tab when storage is unavailable.
  }
  return submission;
}

export function watchCompletion(onComplete: (result: Completion) => void) {
  function sync() {
    const result = readCompletion();
    if (result) onComplete(result);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === StorageKey.Completion) sync();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", sync);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", sync);
  };
}
