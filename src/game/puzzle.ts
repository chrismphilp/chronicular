import type { Figure } from "./figures.ts";
import { calendarDayNumber } from "./time.ts";

export enum Rules {
  Figures = 7,
  FactsPerFigure = 3,
  MaxScore = 100,
  MissCost = 5,
  SecondsPerFigure = 30,
}

export type Puzzle = {
  readonly date: string;
  readonly lineup: readonly Figure[];
};

const firstPuzzleDay = calendarDayNumber("2026-12-24");
const firstOvertimeDay = "2026-12-28";

export function runNumber(date: string) {
  return calendarDayNumber(date) - firstPuzzleDay + 1;
}

// The puzzle's London day determines the rules, including in tabs open at midnight.
export function usesOvertime(date: string) {
  return date >= firstOvertimeDay;
}
