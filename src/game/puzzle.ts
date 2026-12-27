import type { Figure } from "./figures.ts";

export enum Rules {
  Figures = 7,
  MaxScore = 100,
  MissCost = 5,
  SecondsPerFigure = 30,
}

export type Puzzle = {
  readonly date: string;
  readonly lineup: readonly Figure[];
};

// The puzzle's London day determines the rules, including in tabs open at midnight.
export function usesOvertime(date: string) {
  return date >= "2026-12-28";
}
