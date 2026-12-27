import { useLayoutEffect, useRef, useState, type Dispatch } from "react";
import { Book } from "@/art/Book";
import { readCompletion, StorageKey } from "@/game/completion";
import { Action, Screen, type GameAction } from "@/game/state";
import { Calendar } from "./Calendar";
import { Collection } from "./Collection";
import { Instructions } from "./Instructions";
import { Statistics } from "./Statistics";
import { ThemeButton } from "./ThemeButton";
import type { Theme } from "./theme";
import styles from "./Header.module.css";

type Props = {
  date: string;
  collectionSize: number;
  screen: Screen;
  dispatch: Dispatch<GameAction>;
  theme: Theme;
  onTheme: (theme: Theme) => void;
  sound: boolean;
  toggleSound: () => void;
};

export function Header({ date, collectionSize, screen, dispatch, theme, onTheme, sound, toggleSound }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [statisticsOpen, setStatisticsOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  let soundLabel = "Enable sound effects";
  if (sound) soundLabel = "Mute sound effects";

  useLayoutEffect(() => {
    // A saved result also identifies players from before the guide was added.
    if (readCompletion()) return;
    try {
      if (localStorage.getItem(StorageKey.Instructions)) return;
      localStorage.setItem(StorageKey.Instructions, "1");
    } catch {
      // With storage blocked the guide can only be remembered for this page.
    }
    dialog.current?.showModal();
  }, []);

  function showRules() {
    dispatch({ type: Action.Pause });
    dialog.current?.showModal();
  }

  return (
    <header className={styles.header}>
      {screen === Screen.Landing && <Calendar date={date} />}
      {screen !== Screen.Landing && (
        <button onClick={() => dispatch({ type: Action.Home })} className={styles.home} aria-label="Chronicular home">
          <Book />
        </button>
      )}
      <div className={styles.controls}>
        {screen !== Screen.Playing && (
          <button
            className={`${styles.control} ${styles.collection}`}
            onClick={() => setCollectionOpen(true)}
            aria-label="Collection"
            title="Your collection"
            aria-haspopup="dialog"
          >
            <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
              <path d="M0 0h14v15H0zM2 2v11h10V2z" fillRule="evenodd" />
              <path fill="var(--gold)" d="M2 2h10v11H2z" />
              <path fill="var(--button-ink)" d="M5 3h4v1h1v4H9v1H5V8H4V4h1zm-1 7h6v1h1v2H3v-2h1z" />
              <path d="M16 3h2v15H4v-2h12z" />
            </svg>
            <span>Collection</span>
          </button>
        )}
        {screen !== Screen.Playing && (
          <button
            className={styles.control}
            onClick={() => setStatisticsOpen(true)}
            aria-label="Statistics"
            title="Streaks and past scores"
            aria-haspopup="dialog"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M1 7h4v8H1zm5-6h4v14H6zm5 4h4v10h-4z" />
              <path fill="var(--gold)" d="M7 2h2v12H7z" />
              <path fill="var(--divider)" d="M2 8h2v6H2zm10-2h2v8h-2z" />
            </svg>
          </button>
        )}
        <button
          className={styles.control}
          aria-label="Sound effects"
          aria-pressed={sound}
          title={soundLabel}
          onClick={toggleSound}
        >
          <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M1 6h3V5h1V4h1V3h1V2h2v14H7v-1H6v-1H5v-1H4v-1H1z" />
            {sound && <path d="M11 6h2v1h1v4h-1v1h-2v-2h1V8h-1zm3-3h2v2h1v2h1v4h-1v2h-1v2h-2v-3h1v-2h1V8h-1V6h-1z" />}
            {!sound && <path d="M11 6h2v1h1v1h1V7h1V6h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-1h1V9h-1V8h-1z" />}
          </svg>
        </button>
        <ThemeButton theme={theme} onTheme={onTheme} />
        <button className={styles.control} onClick={showRules} aria-label="How to play" title="How to play" aria-haspopup="dialog">
          <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M5 1h8v1h2v6h-2v1h-2v1h-1v2H7V8h2V7h2V6h1V4H6v2H3V2h2zm2 13h3v3H7z" />
          </svg>
        </button>
      </div>
      <Instructions date={date} ref={dialog} onClose={() => dispatch({ type: Action.Resume })} />
      {statisticsOpen && <Statistics date={date} onClose={() => setStatisticsOpen(false)} />}
      {collectionOpen && (
        <Collection key={date} date={date} size={collectionSize} onClose={() => setCollectionOpen(false)} />
      )}
    </header>
  );
}
