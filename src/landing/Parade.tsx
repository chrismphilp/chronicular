import { Sprite } from "@/art/Sprite";
import { spritePaths } from "@/art/sprites";
import { Person } from "@/game/figures";
import { Axis } from "@/ui/Axis";
import styles from "./Parade.module.css";

// The homepage follows birth order independently of the daily puzzle.
const cast: readonly Person[] = [
  Person.Cleopatra,
  Person.Joan,
  Person.Leonardo,
  Person.Elizabeth,
  Person.Napoleon,
  Person.Lincoln,
  Person.Einstein,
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
