import { useId } from "react";
import { Sprite } from "@/art/Sprite";
import { Placement } from "@/art/sprites";
import { birthYear } from "@/game/dates";
import type { Figure } from "@/game/figures";
import styles from "./PlacedFigure.module.css";

type Props = {
  person: Figure;
  position: number;
  placement?: Placement;
  onInspect?: (person: Figure) => void;
};

export function PlacedFigure({ person, position, placement, onInspect }: Props) {
  const id = useId();
  const sprite = <Sprite paths={person.sprites} placement={placement} />;
  const caption = <><span>{person.name}</span><strong>{birthYear(person)}</strong></>;

  return (
    <figure data-highlighted={placement === Placement.Play} className={styles.person} style={{ left: `${position}%` }}>
      {onInspect && <label className={styles.sprite} htmlFor={id}>{sprite}</label>}
      {!onInspect && <div className={styles.sprite}>{sprite}</div>}
      <figcaption className={styles.caption}>
        {!onInspect && caption}
        {onInspect && (
          <button
            id={id}
            aria-label={`Facts about ${person.name}, ${birthYear(person)}`}
            aria-haspopup="dialog"
            onClick={() => onInspect(person)}
          >
            {caption}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
