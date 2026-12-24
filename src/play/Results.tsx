import { Rules } from "@/game/puzzle";
import { score, type GameState } from "@/game/state";
import { PlayButton } from "@/ui/PlayButton";
import styles from "./Results.module.css";

type Props = { game: GameState; onReplay: () => void };

export function Results({ game, onReplay }: Props) {
  return (
    <section className={styles.results} aria-live="polite">
      <h2>{score(game)} / {Rules.MaxScore} points</h2>
      <p>{Rules.Figures} figures in {game.guesses} guesses</p>
      <PlayButton onClick={onReplay}>Play again</PlayButton>
    </section>
  );
}
