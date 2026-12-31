import { useMemo, useState, type ReactNode } from "react";
import { closeBirths } from "@/game/dates";
import type { Figure } from "@/game/figures";
import { Rules, runNumber } from "@/game/puzzle";
import { recap } from "@/game/recap";
import { formatShareText } from "@/game/share";
import { score, type GameState } from "@/game/state";
import { standing } from "@/scores/distribution";
import { firstGuessStats } from "@/scores/firstGuesses";
import { ScoreStatus, type Scores } from "@/scores/useScores";
import { FigureFacts } from "./FigureFacts";
import { NextPuzzle } from "./NextPuzzle";
import { ScoreChart } from "./ScoreChart";
import { ShareResults } from "./ShareResults";
import { useRevealResults } from "./useRevealResults";
import styles from "./Results.module.css";

type Props = {
  game: GameState;
  scores: Scores;
  children: (inspect: (person: Figure) => void) => ReactNode;
};

export function Results({ game, scores, children }: Props) {
  useRevealResults(scores.status === ScoreStatus.Loading);
  const [selected, setSelected] = useState<Figure>();
  const run = `Run #${runNumber(game.puzzle.date)}`;
  const points = score(game);
  const comparison = closeBirths(game.timeline);
  const gapCounts = scores.status === ScoreStatus.Ready && scores.gapCounts;
  const stats = useMemo(() => {
    if (gapCounts) {
      return firstGuessStats(game.puzzle, game.turns, gapCounts);
    }
  }, [game.puzzle, game.turns, gapCounts]);
  const hardest = stats?.find((row) => row.toughest && row.solved) ?? stats?.find((row) => row.toughest);

  return (
    <section className={styles.results} aria-label="Daily results" data-comparison={Boolean(comparison)}>
      <div className={styles.panel}>
        {hardest && (
          <button
            className={styles.toughest}
            aria-haspopup="dialog"
            onClick={() => setSelected(hardest.person)}
          >
            {hardest.toughest} · <span>{hardest.person.name}</span>
          </button>
        )}
        <div className={styles.summary} role="status">
          <h2>
            {points} / {Rules.MaxScore} points
          </h2>
          <p>{recap(game)}</p>
          <div className={styles.rank}>
            {scores.status === ScoreStatus.Ready && standing(scores.counts, points)}
          </div>
        </div>
        {scores.status === ScoreStatus.Ready && (
          <ScoreChart run={run} points={points} counts={scores.counts} />
        )}
        {scores.status !== ScoreStatus.Ready && (
          <div>
            <span>{run}</span>
            {scores.status === ScoreStatus.Loading && <p role="status">Loading today’s scores…</p>}
            {scores.status === ScoreStatus.Unavailable && (
              <p role="status">
                Daily scores unavailable. <button onClick={scores.retry}>Retry</button>
              </p>
            )}
          </div>
        )}
        {comparison && <div className={styles.comparison}>{comparison}</div>}
      </div>
      {children(setSelected)}
      {selected && (
        <FigureFacts
          key={selected.id}
          person={selected}
          stats={stats?.find((row) => row.person.id === selected.id)}
          onClose={() => setSelected(undefined)}
        />
      )}
      <footer className={styles.footer}>
        <ShareResults text={formatShareText(game)} />
        <NextPuzzle date={game.puzzle.date} />
      </footer>
    </section>
  );
}
