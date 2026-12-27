import { Sprite } from "@/art/Sprite";
import { Pose } from "@/art/sprites";
import type { DragControls } from "@/drag/useDrag";
import type { GameState } from "@/game/state";
import { Facts } from "./Facts";
import { turnPrompt } from "./prompts";
import styles from "./Throne.module.css";

type Props = { game: GameState; drag: DragControls };

export function Throne({ game, drag }: Props) {
  const person = game.puzzle.lineup[game.timeline.length];
  const { handlers, dragging, preview, highlight } = drag;

  return (
    <section className={styles.turn} aria-label="Current figure">
      {person.sprites.placement && (
        <link
          rel="preload"
          as="image"
          href={person.sprites.placement}
          fetchPriority="low"
          media="(prefers-reduced-motion: no-preference)"
        />
      )}
      <button
        aria-label={`Place ${person.name}`}
        className={styles.throne}
        data-dragging={dragging}
        {...handlers}
      >
        <Sprite paths={person.sprites} pose={Pose.Seated} />
      </button>
      <div className={styles.profile} aria-live="polite" aria-atomic="true">
        <h2>{person.name}</h2>
        <Facts facts={person.facts} />
      </div>
      <p key={game.guesses} role="status" data-miss={Boolean(game.miss) && highlight === null}>
        {turnPrompt(game, highlight)}
      </p>
      <div
        ref={preview}
        className={styles.preview}
        data-over={highlight !== null}
        hidden={!dragging}
      >
        <div className={styles.floating}>
          <Sprite paths={person.sprites} />
        </div>
      </div>
    </section>
  );
}
