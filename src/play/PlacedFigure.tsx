import { Sprite } from "@/art/Sprite";
import { birthYear } from "@/game/dates";
import type { Figure } from "@/game/figures";
import styles from "./PlacedFigure.module.css";

type Props = {
  person: Figure;
  position: number;
};

export function PlacedFigure({ person, position }: Props) {
  return (
    <figure className={styles.person} style={{ left: `${position}%` }}>
      <div className={styles.sprite}>
        <Sprite paths={person.sprites} />
      </div>
      <figcaption className={styles.caption}>
        <span>{person.name}</span>
        <strong>{birthYear(person)}</strong>
      </figcaption>
    </figure>
  );
}
