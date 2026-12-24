import { useRef, type Dispatch } from "react";
import { Book } from "@/art/Book";
import { Wordmark } from "@/art/Wordmark";
import { Action, Screen, type GameAction } from "@/game/state";
import { Calendar } from "./Calendar";
import { Instructions } from "./Instructions";
import { ThemeButton } from "./ThemeButton";
import type { Theme } from "./theme";
import styles from "./Header.module.css";

type Props = {
  date: string;
  screen: Screen;
  dispatch: Dispatch<GameAction>;
  theme: Theme;
  onTheme: (theme: Theme) => void;
};

export function Header({ date, screen, dispatch, theme, onTheme }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  function showRules() {
    dispatch({ type: Action.Pause });
    dialog.current?.showModal();
  }

  return (
    <header className={styles.header}>
      {screen === Screen.Landing && <Calendar date={date} />}
      {screen !== Screen.Landing && (
        <button onClick={() => dispatch({ type: Action.Home })} className={styles.brand} aria-label="Chronicular home">
          <Book />
          <Wordmark />
        </button>
      )}
      <div className={styles.controls}>
        <ThemeButton theme={theme} onTheme={onTheme} />
        <button className={styles.control} onClick={showRules} aria-label="How to play" title="How to play" aria-haspopup="dialog">
          <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M5 1h8v1h2v6h-2v1h-2v1h-1v2H7V8h2V7h2V6h1V4H6v2H3V2h2zm2 13h3v3H7z" />
          </svg>
        </button>
      </div>
      <Instructions ref={dialog} onClose={() => dispatch({ type: Action.Resume })} />
    </header>
  );
}
