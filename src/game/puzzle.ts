import type { Figure } from "./figures.ts";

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

const firstOvertimeDay = "2026-12-28";

// The puzzle's London day determines the rules, including in tabs open at midnight.
export function usesOvertime(date: string) {
  return date >= firstOvertimeDay;
}
