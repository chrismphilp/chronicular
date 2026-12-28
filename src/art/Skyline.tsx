import { preload } from "react-dom";
import { CastleFlag } from "./harbour/CastleFlag";
import { RooftopSmoke } from "./harbour/RooftopSmoke";
import { HarbourLights } from "./harbour/HarbourLights";
import styles from "./Skyline.module.css";

export function Skyline() {
  preload("/art/harbour.svg?v=2", { as: "image", fetchPriority: "high" });

  return (
    <div className={styles.skyline}>
      <div className={styles.water} />
      <div className={styles.harbour}>
        <CastleFlag />
        <RooftopSmoke />
        <HarbourLights />
      </div>
    </div>
  );
}
