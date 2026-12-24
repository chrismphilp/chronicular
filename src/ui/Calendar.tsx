import { displayDate } from "@/game/puzzle";
import styles from "./Header.module.css";

export function Calendar({ date }: { date: string }) {
  return (
    <time dateTime={date} className={styles.calendar}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path fill="currentColor" d="M0 2h3V0h2v2h6V0h2v2h3v14H0z" />
        <path fill="#fff9dc" d="M1 6h14v9H1z" />
        <path fill="#f7b844" d="M1 3h2v1h2V3h6v1h2V3h2v2H1z" />
        <path fill="#37616a" d="M3 8h2v2H3zm4 0h2v2H7zm4 0h2v2h-2zm-8 3h2v2H3zm4 0h2v2H7z" />
        <path fill="#f19b42" d="M11 11h2v2h-2z" />
      </svg>
      {displayDate(date)}
    </time>
  );
}
