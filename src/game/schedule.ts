import { drawPuzzle } from "./draw.ts";
import { londonDay } from "./london.ts";
import { parsePuzzle } from "./parsePuzzle.ts";
import type { Puzzle } from "./puzzle.ts";

// A server import includes the daily files in a Worker deployment, which
// has no checkout to read from. Only load the puzzle for this London date.
async function scheduledPuzzle(date: string): Promise<Puzzle | undefined> {
  try {
    const file = await import(`../data/puzzles/${date}.json`, { with: { type: "json" } });
    return parsePuzzle(file.default, date);
  } catch (error) {
    // Node and Next.js use different codes for an unscheduled day.
    if (error instanceof Error && "code" in error) {
      if (error.code === "ERR_MODULE_NOT_FOUND" || error.code === "MODULE_NOT_FOUND") return;
    }
    throw error;
  }
}

let current: Puzzle | undefined;

export async function dailyPuzzle(date = londonDay()): Promise<Puzzle> {
  if (process.env.NODE_ENV === "production" && current?.date === date) return current;
  const day = new Date(date);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    throw new Error("Expected a calendar date in YYYY-MM-DD format");
  }

  current = await scheduledPuzzle(date) ?? drawPuzzle(date);
  return current;
}
