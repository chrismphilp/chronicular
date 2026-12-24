import type { Figure } from "@/game/figures";
import { Rules } from "@/game/puzzle";
import type { GameState } from "@/game/state";

export function gapLabel(timeline: Figure[], index: number) {
  const before = timeline[index - 1];
  const after = timeline[index];
  if (!before && !after) return "Start the timeline";
  if (!before) return `Place before ${after.name}`;
  if (!after) return `Place after ${before.name}`;
  return `Place between ${before.name} and ${after.name}`;
}

export function turnPrompt({ timeline, miss }: GameState, target: number | null) {
  if (target !== null) return gapLabel(timeline, target);
  if (miss) return `${miss.hint}!  −${Rules.MissCost} points`;
  if (!timeline.length) return "Drag to the + to begin";
  return "Drag to a + in order of birth";
}
