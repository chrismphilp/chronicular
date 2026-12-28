import type { FigureStats } from "@/scores/firstGuesses";
import styles from "./FirstGuesses.module.css";

export function FirstGuesses({ stats }: { stats: FigureStats }) {
  const { correct, total, mistake, toughest, personalBest } = stats;
  const percent = Math.round((100 * correct) / total);
  let sample = `${total.toLocaleString("en-GB")} players`;

  if (total === 1) {
    sample = "1 player";
  }

  return (
    <section className={styles.section} aria-label="First guesses">
      <div className={styles.heading}>
        <h3>First guesses</h3>
        <span>{sample}</span>
      </div>
      <div className={styles.bar} aria-hidden="true">
        <div style={{ width: `${percent}%` }} />
      </div>
      <div>
        <strong>{percent}%</strong> got it right.
      </div>
      {mistake && (
        <div>
          <strong>{Math.round((100 * mistake.count) / total)}%</strong> chose the spot {mistake.position}.
        </div>
      )}
      {toughest && (
        <div className={styles.highlight}>
          {toughest}
          {personalBest && " · You got it first try!"}
        </div>
      )}
      {!toughest && personalBest && <div className={styles.highlight}>Your toughest first-try win!</div>}
    </section>
  );
}
