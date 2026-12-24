import { Hourglass } from "@/art/Hourglass";
import styles from "./Title.module.css";

export function Title() {
  return (
    <div className={styles.title}>
      <div className={styles.ornament}>
        <Hourglass />
      </div>
      <h1>Chronicular</h1>
      <p>Seven figures. One timeline.</p>
    </div>
  );
}
