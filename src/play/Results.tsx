import { Rules } from "@/game/puzzle";
import { score, type GameState } from "@/game/state";
import { NextPuzzle } from "./NextPuzzle";
import styles from "./Results.module.css";

export function Results({ game }: { game: GameState }) {
  let summary = `${Rules.Figures} figures in ${game.guesses} guesses`;
  if (game.timeouts) {
    summary = `${Rules.Figures - game.timeouts} placed by you · ${game.timeouts} timed out`;
  }

  return (
    <section className={styles.results}>
      <div role="status">
        <h2>{score(game)} / {Rules.MaxScore} points</h2>
        <p>{summary}</p>
      </div>
      <NextPuzzle date={game.puzzle.date} />
    </section>
  );
}
