import { preload } from "react-dom";
import styles from "./Skyline.module.css";

export function Skyline() {
  preload("/art/harbour.svg", { as: "image", fetchPriority: "high" });

  return (
    <div className={styles.skyline}>
      <div className={styles.water} />
      <div className={styles.harbour} />
    </div>
  );
}
