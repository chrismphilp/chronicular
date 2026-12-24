import { useRef } from "react";
import { Hourglass } from "@/art/Hourglass";
import { Screen } from "@/game/state";
import { Calendar } from "./Calendar";
import { Instructions } from "./Instructions";
import styles from "./Header.module.css";

type Props = {
  date: string;
  screen: Screen;
  onHome: () => void;
};

export function Header({ date, screen, onHome }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <header className={styles.header}>
      {screen === Screen.Landing && <Calendar date={date} />}
      {screen !== Screen.Landing && (
        <button onClick={onHome} className={styles.brand} aria-label="Chronicular home">
          <Hourglass />
          Chronicular
        </button>
      )}
      <button className={styles.help} onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 17 17" aria-hidden="true">
          <path fill="currentColor" d="M5 0h7v1h2v1h1v1h1v2h1v7h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z" />
          <path fill="#fff8dc" d="M6 3h5v1h1v4h-1v1H9v2H7V8h1V7h2V5H7v2H5V4h1zm1 9h2v2H7z" />
        </svg>
        How to play
      </button>
      <Instructions ref={dialog} />
    </header>
  );
}
