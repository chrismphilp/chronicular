import type { Dispatch } from "react";
import { inOvertime, type TurnClock } from "@/game/clock";
import type { GameAction } from "@/game/state";
import { useCountdown } from "@/game/useCountdown";
import styles from "./Countdown.module.css";

const urgentSeconds = 5;

type Props = { clock: TurnClock; dispatch: Dispatch<GameAction> };

export function Countdown({ clock, dispatch }: Props) {
  const seconds = useCountdown(clock, dispatch);
  const overtime = inOvertime(clock);

  return (
    <div
      role="timer"
      aria-label="Time left"
      data-paused={clock.deadline === undefined && !clock.untimed}
      data-urgent={!overtime && seconds <= urgentSeconds}
      data-overtime={overtime}
      className={styles.timer}
    >
      <svg viewBox="0 0 19 21" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 0h5v2h-2v1h3v1h2V3h-1V2h3v1h1v2h-2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1h-2v1H7v-1H5v-1H3v-1H2v-1H1v-2H0V9h1V7h1V6h1V5h2V4h2V3h2V2H7z"
        />
        <path
          fill="var(--gold)"
          d="M7 5h5v1h2v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-2v1H7v-1H5v-1H4v-1H3v-2H2v-4h1V8h1V7h1V6h2z"
        />
        <path fill="var(--button-ink)" d="M9 7h2v5h3v2H9z" />
      </svg>
      <span>
        {overtime && "OVERTIME"}
        {!overtime && `${seconds}s`}
      </span>
    </div>
  );
}
