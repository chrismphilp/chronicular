import { birthYear, closeBirths } from "@/game/dates";
import type { Figure } from "@/game/figures";
import { Rules } from "@/game/puzzle";
import { Hint, type GameState } from "@/game/state";

export function gapLabel(timeline: Figure[], index: number) {
  const before = timeline[index - 1];
  const after = timeline[index];
  if (!before && !after) return "Start the timeline";
  if (!before) return `Place before ${after.name}`;
  if (!after) return `Place after ${before.name}`;
  return `Place between ${before.name} and ${after.name}`;
}

export function turnPrompt({ timeline, miss, puzzle }: GameState, target: number | null) {
  if (target !== null) return gapLabel(timeline, target);
  if (miss?.hint === Hint.Timeout) return `${miss.hint}!  −${Rules.MissCost} points`;
  if (miss) {
    let index = miss.gap;
    if (miss.hint === Hint.Earlier) index--;
    const neighbour = timeline[index];
    return `${miss.hint} ${neighbour.name} (${birthYear(neighbour)}) · −${Rules.MissCost} points`;
  }
  if (!timeline.length) return `Tap + or drag ${puzzle.lineup[0].name} to it.`;
  if (timeline.length === 1) return `Was ${puzzle.lineup[1].name} born before or after ${timeline[0].name}?`;
  const lastPlaced = puzzle.lineup[timeline.length - 1];
  return closeBirths(timeline, lastPlaced) ?? "Drag to a + in order of birth";
}
