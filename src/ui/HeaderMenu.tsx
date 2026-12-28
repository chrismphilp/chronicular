import { useCallback, useId, useRef, useState } from "react";
import { Collection } from "@/collection/Collection";
import { SoundButton } from "./SoundButton";
import { Statistics } from "./Statistics";
import header from "./Header.module.css";
import styles from "./HeaderMenu.module.css";

type Props = {
  date: string;
  collectionSize: number;
  sound: boolean;
  toggleSound: () => void;
};

enum Panel {
  PreparingCollection,
  Collection,
  Statistics,
}

export function HeaderMenu({ date, collectionSize, sound, toggleSound }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<Panel>();
  const preparing = panel === Panel.PreparingCollection;
  const showCollection = useCallback(() => setPanel(Panel.Collection), []);

  function closePanel() {
    setPanel(undefined);
    // The button that opened the dialog is now inside a closed popover.
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={trigger} className={header.control} popoverTarget={id} aria-label="Menu" title="Menu">
        <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d="M1 2h16v3H1zm0 6h16v3H1zm0 6h16v3H1z" />
        </svg>
      </button>
      <div
        id={id}
        popover="auto"
        className={styles.menu}
        role="group"
        aria-label="Game menu"
        data-nosnippet=""
        onBeforeToggle={(event) => {
          // Escape or a tap outside can cancel a slow open. showModal closes this popover once ready.
          if (event.newState === "closed" && preparing) {
            setPanel(undefined);
          }
        }}
      >
        <button
          aria-haspopup="dialog"
          aria-busy={preparing}
          onClick={() => setPanel(Panel.PreparingCollection)}
        >
          <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M0 0h14v15H0zM2 2v11h10V2z" fillRule="evenodd" />
            <path fill="var(--gold)" d="M2 2h10v11H2z" />
            <path fill="var(--button-ink)" d="M5 3h4v1h1v4H9v1H5V8H4V4h1zm-1 7h6v1h1v2H3v-2h1z" />
            <path d="M16 3h2v15H4v-2h12z" />
          </svg>
          Collection
        </button>
        <button
          popoverTarget={id}
          popoverTargetAction="hide"
          aria-haspopup="dialog"
          onClick={() => setPanel(Panel.Statistics)}
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M1 7h4v8H1zm5-6h4v14H6zm5 4h4v10h-4z" />
            <path fill="var(--gold)" d="M7 2h2v12H7z" />
            <path fill="var(--divider)" d="M2 8h2v6H2zm10-2h2v8h-2z" />
          </svg>
          Statistics
        </button>
        <SoundButton sound={sound} toggleSound={toggleSound}>
          Sound effects
          <span aria-hidden="true">
            {sound && "On"}
            {!sound && "Off"}
          </span>
        </SoundButton>
      </div>
      {(preparing || panel === Panel.Collection) && (
        <Collection
          key={date}
          date={date}
          size={collectionSize}
          preparing={preparing}
          onReady={showCollection}
          onClose={closePanel}
        />
      )}
      {panel === Panel.Statistics && <Statistics date={date} onClose={closePanel} />}
    </>
  );
}
