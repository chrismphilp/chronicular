import { Sprite } from "@/art/Sprite";
import { spritePaths } from "@/art/sprites";
import type { CatalogueId } from "@/game/figures";
import { Axis } from "@/ui/Axis";
import styles from "./Parade.module.css";

// The homepage follows birth order independently of the daily puzzle.
const cast: readonly CatalogueId[] = [
  "cleopatra-vii",
  "joan-of-arc",
  "leonardo-da-vinci",
  "elizabeth-i-of-england",
  "napoleon-bonaparte",
  "abraham-lincoln",
  "albert-einstein",
];

export function Parade() {
  return (
    <div className={styles.parade} aria-hidden="true">
      <Axis />
      {cast.map((person) => (
        <div key={person} data-person={person} className={styles.marker}>
          <div className={styles.figure}>
            <Sprite paths={spritePaths(person)} />
          </div>
        </div>
      ))}
    </div>
  );
}
