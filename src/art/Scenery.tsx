import styles from "./Scenery.module.css";

export function Scenery() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.sky}>
        <div className={styles.sun} />
        <div className={styles.clouds} />
        <div className={styles.birds} />
        <div className={styles.landmarks} />
      </div>
      <div className={styles.ground} />
      <div className={styles.garden} />
    </div>
  );
}
