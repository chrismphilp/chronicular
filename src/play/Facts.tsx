import type { Figure } from "@/game/figures";
import styles from "./Facts.module.css";

export function Facts({ facts }: Pick<Figure, "facts">) {
  return (
    <ul className={styles.facts} aria-label="Three clues">
      {facts.map((fact) => <li key={fact}>{fact}</li>)}
    </ul>
  );
}
