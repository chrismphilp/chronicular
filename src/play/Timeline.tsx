import { position } from "@/drag/targets";
import type { DragControls } from "@/drag/useDrag";
import type { Figure } from "@/game/figures";
import { missedGapsFor, Screen, type GameState } from "@/game/state";
import { Axis } from "@/ui/Axis";
import { Gap } from "./Gap";
import { PlacedFigure } from "./PlacedFigure";
import { placementFor } from "./placement";
import styles from "./Timeline.module.css";

const crowdedAt = 4;
const halfGap = 0.5;

type Props = {
  game: GameState;
  drag: DragControls;
  onPlace: (gap: number) => void;
  onInspect?: (person: Figure) => void;
};

export function Timeline({ game, drag, onPlace, onInspect }: Props) {
  const { timeline, screen } = game;
  const missedGaps = missedGapsFor(game);
  const { rail, highlight, dragging } = drag;
  const gaps = timeline.length + 1;
  const finished = screen === Screen.Complete;

  function figurePosition(index: number) {
    if (finished) {
      return position(index, timeline.length);
    }

    return position(index + halfGap, gaps);
  }

  return (
    <div
      ref={rail}
      className={styles.rail}
      role="group"
      aria-label="Timeline, earliest to latest birth"
      data-crowded={timeline.length >= crowdedAt}
      data-dragging={dragging}
      data-complete={finished}
    >
      <Axis />
      <div className={styles.ends} aria-hidden="true">
        <span>Earlier</span>
        <span>Later</span>
      </div>
      {timeline.map((person, index) => (
        <PlacedFigure
          key={person.id}
          person={person}
          position={figurePosition(index)}
          placement={placementFor(game, person)}
          onInspect={onInspect}
        />
      ))}
      {!finished &&
        Array.from({ length: gaps }, (_, index) => (
          <Gap
            key={index}
            timeline={timeline}
            index={index}
            position={position(index, gaps)}
            selected={highlight === index}
            missed={missedGaps.includes(index)}
            onPlace={onPlace}
          />
        ))}
    </div>
  );
}
