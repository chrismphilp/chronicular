import { Rules } from "@/game/puzzle";
import { Screen, type GameState } from "@/game/state";
import styles from "./Progress.module.css";

export function Progress({ game }: { game: GameState }) {
  const placed = game.timeline.length;
  let label = `Figure ${placed + 1} of ${Rules.Figures}`;
  if (game.screen === Screen.Complete) label = "Timeline complete!";

  return (
    <div className={styles.progress}>
      <h1>{label}</h1>
      <div className={styles.track} aria-hidden="true">
        {game.puzzle.lineup.map(({ id }, index) => (
          <span key={id} data-filled={index < placed} data-current={index === placed} />
        ))}
      </div>
    </div>
  );
}
