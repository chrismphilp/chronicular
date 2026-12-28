import { Placement } from "../art/sprites.ts";
import type { Figure } from "../game/figures.ts";
import type { GameState } from "../game/state.ts";

export function placementFor(game: GameState, person: Figure): Placement | undefined {
  if (game.highlight === person) {
    return Placement.Play;
  }

  // Restoring a saved score should not download seven animation strips.
  if (game.restored) {
    return;
  }

  // The timeline is chronological, but turns are recorded in puzzle order.
  const turn = game.turns[game.puzzle.lineup.indexOf(person)];

  if (turn?.timedOut === false) {
    return Placement.Hold;
  }
}
