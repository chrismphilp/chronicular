import { useLayoutEffect, useRef, type Dispatch } from "react";
import { Book } from "@/art/Book";
import { readCompletion } from "@/game/completion";
import { StorageKey } from "@/storageKey";
import { Action, Screen, type GameAction } from "@/game/state";
import { Calendar } from "./Calendar";
import { HeaderMenu } from "./HeaderMenu";
import { Instructions } from "./Instructions";
import { SoundButton } from "./SoundButton";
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

export function Header({
  date,
  collectionSize,
  screen,
  dispatch,
  theme,
  onTheme,
  sound,
  toggleSound,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    // A saved result also identifies players from before the guide was added.
    if (readCompletion()) {
      return;
    }

    try {
      if (localStorage.getItem(StorageKey.Instructions)) {
        return;
      }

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
        <button
          onClick={() => dispatch({ type: Action.Home })}
          className={styles.home}
          aria-label="Chronicular home"
        >
          <Book />
        </button>
      )}
      <div className={styles.controls} role="group" aria-label="Game controls">
        <ThemeButton theme={theme} onTheme={onTheme} />
        <button
          className={styles.control}
          onClick={showRules}
          aria-label="How to play"
          title="How to play"
          aria-haspopup="dialog"
        >
          <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M5 1h8v1h2v6h-2v1h-2v1h-1v2H7V8h2V7h2V6h1V4H6v2H3V2h2zm2 13h3v3H7z" />
          </svg>
        </button>
        {screen === Screen.Playing && (
          <SoundButton className={styles.control} sound={sound} toggleSound={toggleSound} />
        )}
        {screen !== Screen.Playing && (
          <HeaderMenu date={date} collectionSize={collectionSize} sound={sound} toggleSound={toggleSound} />
        )}
      </div>
      <Instructions date={date} ref={dialog} onClose={() => dispatch({ type: Action.Resume })} />
    </header>
  );
}
