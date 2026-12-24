import { Sprite } from "@/art/Sprite";
import { spritePaths } from "@/art/sprites";
import { Person } from "@/game/figures";
import { Axis } from "@/ui/Axis";
import styles from "./Parade.module.css";

// The title illustration stays the same without revealing today's order.
const cast: Person[] = [
  Person.Cleopatra, Person.Leonardo, Person.Joan, Person.Napoleon,
  Person.Elizabeth, Person.Einstein, Person.Lincoln,
];

export function Parade() {
  return (
    <div className={styles.parade} aria-hidden="true">
      <Axis />
      {cast.map((person) => (
        <div key={person} className={styles.marker}>
          <div className={styles.figure}>
            <Sprite paths={spritePaths(person)} />
          </div>
        </div>
      ))}
    </div>
  );
}
