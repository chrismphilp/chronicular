import { Milliseconds } from "./time";
import { nextMidnight } from "./london";
import type { Puzzle } from "./puzzle";

async function fetchPuzzle(signal: AbortSignal): Promise<Puzzle | undefined> {
  try {
    const response = await fetch("/api/puzzle", { signal, cache: "no-store" });

    if (response.ok) {
      return await response.json();
    }
  } catch {
    // A suspended or offline tab will retry when it reconnects.
  }
}

type Rollover = {
  onMidnight: () => void;
  onNewDay: (puzzle: Puzzle) => void;
};

export function scheduleRollover(date: string, { onMidnight, onNewDay }: Rollover) {
  const midnight = nextMidnight(date);
  const controller = new AbortController();
  const { signal } = controller;
  let pending = false;
  let timer: number;

  async function checkDate() {
    if (pending || signal.aborted) {
      return;
    }

    window.clearTimeout(timer);
    const remaining = midnight - Date.now();

    if (remaining > 0) {
      timer = window.setTimeout(checkDate, remaining);

      return;
    }

    pending = true;
    onMidnight();
    const puzzle = await fetchPuzzle(signal);

    if (signal.aborted) {
      return;
    }

    if (puzzle && puzzle.date > date) {
      return onNewDay(puzzle);
    }

    pending = false;
    timer = window.setTimeout(checkDate, Milliseconds.Minute);
  }

  checkDate();
  window.addEventListener("pageshow", checkDate, { signal });
  window.addEventListener("online", checkDate, { signal });
  document.addEventListener("visibilitychange", checkDate, { signal });

  return () => {
    window.clearTimeout(timer);
    controller.abort();
  };
}
