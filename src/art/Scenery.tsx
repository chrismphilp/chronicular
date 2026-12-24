import { Shore } from "./Shore";
import { Skyline } from "./Skyline";
import styles from "./Scenery.module.css";

export function Scenery() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <Skyline />
      <Shore />
      <div className={styles.foreground} />
      <div className={styles.flurries} />
    </div>
  );
}
