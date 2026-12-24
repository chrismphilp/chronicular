import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { drawPuzzle } from "./draw.ts";
import { londonDay } from "./london.ts";
import { parsePuzzle } from "./parsePuzzle.ts";
import type { Puzzle } from "./puzzle.ts";

export function puzzlePath(date: string) {
  const day = new Date(date);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    throw new Error("Expected a calendar date in YYYY-MM-DD format");
  }
  return join(process.cwd(), "src/data/puzzles", `${date}.json`);
}

// Read only the requested London day. The order in the file is the play order.
function scheduledPuzzle(date: string) {
  const path = puzzlePath(date);
  if (!existsSync(path)) return;
  return parsePuzzle(readFileSync(path, "utf8"), date);
}

// Keep just the current puzzle per server process. Local edits appear on refresh.
let current: Puzzle | undefined;

export function dailyPuzzle(date = londonDay()): Puzzle {
  if (process.env.NODE_ENV === "production" && current?.date === date) return current;
  current = scheduledPuzzle(date) ?? drawPuzzle(date);
  return current;
}
