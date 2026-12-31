import { useState, type PointerEvent } from "react";
import { Rules } from "@/game/puzzle";
import { describeScore } from "@/scores/distribution";
import styles from "./ScoreChart.module.css";

type Props = { run: string; points: number; counts: number[] };

const tickInterval = 25;

export function ScoreChart({ run, points, counts }: Props) {
  const [selected, select] = useState<number>();
  const peak = Math.max(1, ...counts);
  const value = selected ?? points;
  const description = describeScore(value, counts[value / Rules.MissCost]);

  function inspect(event: PointerEvent<HTMLInputElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) * counts.length) / width);

    if (index >= 0 && index < counts.length) {
      select(index * Rules.MissCost);
    }
  }

  return (
    <div className={styles.chart} data-inspecting={selected !== undefined}>
      <div className={styles.caption} data-marker-left={points < Rules.MaxScore / 2}>
        <span id="daily-run">{run}</span>
        {selected !== undefined && <span aria-hidden="true">{description}</span>}
      </div>
      <div className={styles.plot} aria-hidden="true">
        {counts.map((count, index) => {
          const score = index * Rules.MissCost;

          return (
            <div
              key={score}
              className={styles.column}
              data-mine={score === points}
              data-selected={score === selected}
            >
              {score === points && <span className={styles.marker}>You</span>}
              {count > 0 && <div className={styles.bar} style={{ height: `${(100 * count) / peak}%` }} />}
              {score % tickInterval === 0 && <span className={styles.tick}>{score}</span>}
            </div>
          );
        })}
      </div>
      <input
        type="range"
        aria-label="Daily score distribution"
        aria-describedby="daily-run"
        aria-valuetext={description}
        max={Rules.MaxScore}
        step={Rules.MissCost}
        value={value}
        onChange={(event) => select(event.currentTarget.valueAsNumber)}
        onPointerDown={inspect}
        onPointerMove={inspect}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            select(undefined);
          }
        }}
        onBlur={() => select(undefined)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            select(undefined);
          }
        }}
      />
    </div>
  );
}
