import { useLayoutEffect, useRef, useState } from "react";
import { StorageKey } from "@/storageKey";
import { readHistory, scoreHistory } from "@/game/history";
import { Rules } from "@/game/puzzle";
import { Dialog } from "./Dialog";
import styles from "./Statistics.module.css";

const calendar = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/London",
});

export function Statistics({ date, onClose }: { date: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [{ scores, available }, setHistory] = useState(readHistory);
  const { days, average, current, longest } = scoreHistory(scores, date);

  useLayoutEffect(() => {
    dialog.current?.showModal();

    function sync(event: StorageEvent) {
      if (!event.key || event.key === StorageKey.History) {
        setHistory(readHistory());
      }
    }

    window.addEventListener("storage", sync);

    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <Dialog ref={dialog} labelledBy="statistics-title" closeLabel="Close statistics" onClose={onClose}>
      <div className={styles.panel}>
        <h2 id="statistics-title">Statistics</h2>
        <dl>
          <div>
            <dt>Average score</dt>
            <dd>{average ?? "—"}</dd>
          </div>
          <div>
            <dt>Current streak</dt>
            <dd>{current}</dd>
          </div>
          <div>
            <dt>Best streak</dt>
            <dd>{longest}</dd>
          </div>
        </dl>
        <h3 id="past-scores">Past scores</h3>
        {days.length === 0 && <p>Finish your first puzzle to start a streak.</p>}
        {days.length > 0 && (
          <ol aria-labelledby="past-scores" tabIndex={0}>
            {days.map((day) => (
              <li key={day}>
                <time dateTime={day}>{calendar.format(new Date(day))}</time>
                <span>
                  <strong>{scores[day]}</strong> / {Rules.MaxScore}
                </span>
              </li>
            ))}
          </ol>
        )}
        {!available && (
          <p className={styles.notice}>
            Browser storage is unavailable. New scores will only last until you close or refresh this page.
          </p>
        )}
      </div>
    </Dialog>
  );
}
