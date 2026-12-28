import { Rules } from "./puzzle.ts";
import { firstTry } from "./score.ts";
import { resultSummary } from "./share.ts";
import type { GameState } from "./state.ts";

export function recap(game: GameState) {
  const { turns, guesses, timeouts, overtimes } = game;

  // Older saves don't say how many different people took more than one try.
  if (turns.length !== Rules.Figures) {
    return resultSummary(game);
  }

  const first = turns.filter(firstTry).length;

  if (first === Rules.Figures) {
    return "All seven on the first try!";
  }

  const misses = guesses - (Rules.Figures - timeouts);
  const parts = [`${first} on the first try`];

  if (misses === 1) {
    parts.push("1 miss");
  }

  if (misses > 1) {
    parts.push(`${misses} misses`);
  }

  if (timeouts) {
    parts.push(`${timeouts} timed out`);
  }

  if (overtimes) {
    parts.push(`${overtimes} in overtime`);
  }

  return parts.join(" · ");
}
