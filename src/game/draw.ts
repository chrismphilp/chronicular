import type { Figure } from "./figures.ts";
import { londonDay } from "./london.ts";
import { Rules, type Puzzle } from "./puzzle.ts";
import { poolForDay } from "./rounds.ts";

// Draw by rank among the remaining people. Tracking just the selected indices
// preserves the original draw order without copying or scanning the catalogue.
export function dailyPuzzle(date = londonDay(), catalogue = poolForDay(date)): Puzzle {
  if (catalogue.length < Rules.Figures) throw new Error("Not enough figures for a round");

  let seed = Date.parse(date) / 1000;
  const selected: number[] = [];
  const lineup: Figure[] = [];

  while (lineup.length < Rules.Figures) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const remaining = catalogue.length - selected.length;
    let index = Math.floor((seed / 2 ** 32) * remaining);

    // Skip earlier picks in ascending order, then insert at the sorted position.
    let position = 0;
    while (position < selected.length && selected[position] <= index) {
      index++;
      position++;
    }
    selected.splice(position, 0, index);
    lineup.push(catalogue[index]);
  }

  return { date, lineup };
}
