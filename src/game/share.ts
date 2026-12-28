import { siteUrl } from "../site.ts";
import { displayDate } from "./dates.ts";
import { Rules } from "./puzzle.ts";
import type { Turn } from "./score.ts";
import { score, type GameState } from "./state.ts";

export function resultSummary({ guesses, timeouts, overtimes }: GameState) {
  if (timeouts) {
    return `${Rules.Figures - timeouts} placed by you · ${timeouts} timed out`;
  }

  if (overtimes) {
    return `${Rules.Figures} placed by you · ${overtimes} in overtime`;
  }

  return `${Rules.Figures} figures in ${guesses} guesses`;
}

const squaresByGuess: Partial<Record<number, string>> = {
  1: "🟩",
  2: "🟨",
  3: "🟧",
};

function square({ guesses, timedOut, overtime }: Turn) {
  if (timedOut || overtime) {
    return "⬜";
  }

  return squaresByGuess[guesses] ?? "🟥";
}

export function formatShareText(game: GameState) {
  let row = resultSummary(game);

  if (game.turns.length === Rules.Figures) {
    row = game.turns.map(square).join("");
  }

  return [
    `📜 Chronicular · ${displayDate(game.puzzle.date)}`,
    row,
    `${score(game)} / ${Rules.MaxScore} points`,
    siteUrl,
  ].join("\n");
}
