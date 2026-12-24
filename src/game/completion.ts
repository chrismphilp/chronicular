import { Rules } from "./puzzle.ts";

export type Completion = {
  date: string;
  guesses: number;
  timeouts: number;
};

enum StorageKey {
  Completion = "chronicular:completion:v1",
}

function validCompletion(value: unknown): value is Completion {
  if (!value || typeof value !== "object") return false;
  const { date, guesses, timeouts } = value as Partial<Completion>;

  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && typeof timeouts === "number" && Number.isInteger(timeouts)
    && timeouts >= 0 && timeouts <= Rules.Figures
    && typeof guesses === "number" && Number.isSafeInteger(guesses)
    && guesses >= Rules.Figures - timeouts;
}

export function readCompletion(): Completion | undefined {
  try {
    const item = localStorage.getItem(StorageKey.Completion);
    if (!item) return;
    const result: unknown = JSON.parse(item);
    if (validCompletion(result)) return result;
  } catch {
    // Storage may be blocked or contain malformed JSON.
  }
}

export function saveCompletion(result: Completion) {
  const previous = readCompletion();
  if (previous && previous.date >= result.date) return;

  try {
    localStorage.setItem(StorageKey.Completion, JSON.stringify(result));
  } catch {
    // The reducer still locks this tab when storage is unavailable.
  }
}

export function watchCompletion(onComplete: (result: Completion) => void) {
  function sync() {
    const result = readCompletion();
    if (result) onComplete(result);
  }

  function onStorage(event: StorageEvent) {
    if (event.key === StorageKey.Completion) sync();
  }

  sync();
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", sync);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", sync);
  };
}
