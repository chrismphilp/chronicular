import { LanternFlame } from "./harbour/LanternFlame";
import { Shore } from "./Shore";
import { Skyline } from "./Skyline";
import styles from "./Scenery.module.css";

export function Scenery() {
  return (
    <div className={styles.scene} data-scenery="" aria-hidden="true">
      <Skyline />
      <Shore />
      <div className={styles.foreground}>
        <LanternFlame />
      </div>
      <div className={styles.flurries} />
    </div>
  );
}
