import type { ReactNode } from "react";
import { Rules } from "@/game/puzzle";
import { formatShareText, resultSummary } from "@/game/share";
import { score, type GameState } from "@/game/state";
import { standing } from "@/scores/distribution";
import { ScoreStatus, type Scores } from "@/scores/useScores";
import { NextPuzzle } from "./NextPuzzle";
import { ScoreChart } from "./ScoreChart";
import { ShareResults } from "./ShareResults";
import { useRevealResults } from "./useRevealResults";
import styles from "./Results.module.css";

type Props = { game: GameState; scores: Scores; children: ReactNode };

export function Results({ game, scores, children }: Props) {
  useRevealResults(scores.status === ScoreStatus.Loading);
  const points = score(game);

  return (
    <section className={styles.results} aria-label="Daily results">
      <div className={styles.panel}>
        <div className={styles.summary} role="status">
          <h2>{points} / {Rules.MaxScore} points</h2>
          <p>{resultSummary(game)}</p>
          <div className={styles.rank}>
            {scores.status === ScoreStatus.Ready && standing(scores.counts, points)}
          </div>
        </div>
        {scores.status === ScoreStatus.Ready && <ScoreChart points={points} counts={scores.counts} />}
        {scores.status === ScoreStatus.Loading && <p role="status">Loading today’s scores…</p>}
        {scores.status === ScoreStatus.Unavailable && (
          <p role="status">
            Daily scores unavailable. <button onClick={scores.retry}>Retry</button>
          </p>
        )}
      </div>
      {children}
      <footer className={styles.footer}>
        <ShareResults text={formatShareText(game)} />
        <NextPuzzle date={game.puzzle.date} />
      </footer>
    </section>
  );
}
