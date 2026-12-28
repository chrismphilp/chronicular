import { Milliseconds } from "./time.ts";
import type { Figure } from "./figures.ts";
import { Rules, type Puzzle } from "./puzzle.ts";
import { poolForDay } from "./rounds.ts";

// These parameters are part of the published sequence of daily draws.
const multiplier = 1_664_525;
const increment = 1_013_904_223;
const seedBits = 32;
const seedRange = 2 ** seedBits;

// Draw by rank among the remaining people. Tracking just the selected indices
// preserves the original draw order without copying or scanning the catalogue.
export function drawPuzzle(date: string, catalogue = poolForDay(date)): Puzzle {
  if (catalogue.length < Rules.Figures) {
    throw new Error("Not enough figures for a round");
  }

  let seed = Date.parse(date) / Milliseconds.Second;
  const selected: number[] = [];
  const cast: Figure[] = [];

  while (cast.length < Rules.Figures) {
    seed = (Math.imul(multiplier, seed) + increment) >>> 0;
    const remaining = catalogue.length - selected.length;
    let index = Math.floor((seed / seedRange) * remaining);

    // Skip earlier picks in ascending order, then insert at the sorted position.
    let position = 0;

    while (position < selected.length && selected[position] <= index) {
      index++;
      position++;
    }

    selected.splice(position, 0, index);
    cast.push(catalogue[index]);
  }

  return { date, lineup: cast };
}
