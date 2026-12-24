import { Hourglass } from "@/art/Hourglass";
import { useMidnightCountdown } from "@/game/useMidnightCountdown";
import styles from "./NextPuzzle.module.css";

export function NextPuzzle({ date }: { date: string }) {
  const time = useMidnightCountdown(date);

  return (
    <div className={styles.next}>
      <Hourglass />
      Next puzzle in
      <span role="timer" aria-label="Next puzzle in">{time}</span>
    </div>
  );
}
