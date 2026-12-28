import type { Dispatch } from "react";
import { Rules } from "@/game/puzzle";
import { score, Screen, type GameAction, type GameState } from "@/game/state";
import { Countdown } from "./Countdown";
import styles from "./Progress.module.css";

type Props = { game: GameState; dispatch: Dispatch<GameAction> };

export function Progress({ game, dispatch }: Props) {
  const placed = game.timeline.length;
  const perfect = game.screen === Screen.Complete && score(game) === Rules.MaxScore;
  let label = `Figure ${placed + 1} of ${Rules.Figures}`;

  if (game.screen === Screen.Complete) {
    label = "Timeline complete!";
  }

  return (
    <div className={styles.progress}>
      <div className={styles.status}>
        <h1>{label}</h1>
        {game.screen === Screen.Playing && placed > 0 && (
          <Countdown key={placed} clock={game.clock} dispatch={dispatch} />
        )}
      </div>
      <div className={styles.track} data-perfect={perfect} aria-hidden="true">
        {game.puzzle.lineup.map(({ id }, index) => (
          <span
            key={id}
            data-filled={index < placed}
            data-current={index === placed}
            data-spark={game.highlight?.id === id}
          />
        ))}
      </div>
    </div>
  );
}
