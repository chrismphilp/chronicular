import { useState } from "react";
import { position } from "@/drag/targets";
import type { DragControls } from "@/drag/useDrag";
import type { Figure } from "@/game/figures";
import { remainingGaps, Screen, type GameState } from "@/game/state";
import { Axis } from "@/ui/Axis";
import { FigureFacts } from "./FigureFacts";
import { Gap } from "./Gap";
import { PlacedFigure } from "./PlacedFigure";
import styles from "./Timeline.module.css";

type Props = {
  game: GameState;
  drag: DragControls;
  onPlace: (gap: number) => void;
};

export function Timeline({ game, drag, onPlace }: Props) {
  const [selected, setSelected] = useState<Figure>();
  const { timeline, screen, miss } = game;
  const { rail, highlight, dragging } = drag;
  const gaps = timeline.length + 1;
  const { first, last } = remainingGaps(game);
  const finished = screen === Screen.Complete;
  let inspect: ((person: Figure) => void) | undefined;
  if (finished) inspect = setSelected;

  function figurePosition(index: number) {
    if (finished) return position(index, timeline.length);
    return position(index + 0.5, gaps);
  }

  return (
    <div
      ref={rail}
      className={styles.rail}
      role="group"
      aria-label="Timeline, earliest to latest birth"
      data-crowded={timeline.length >= 4}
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
          highlighted={game.highlight === person}
          onInspect={inspect}
        />
      ))}
      {selected && <FigureFacts person={selected} onClose={() => setSelected(undefined)} />}
      {!finished && Array.from({ length: gaps }, (_, index) => (
        <Gap
          key={index}
          timeline={timeline}
          index={index}
          position={position(index, gaps)}
          selected={highlight === index}
          disabled={index < first || index > last}
          missed={miss?.gap === index}
          onPlace={onPlace}
        />
      ))}
    </div>
  );
}
