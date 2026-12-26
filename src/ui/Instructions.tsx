import type { RefObject } from "react";
import { Rules } from "@/game/puzzle";
import { Book } from "@/art/Book";
import { PlacementExample } from "./PlacementExample";
import { PlayButton } from "./PlayButton";
import styles from "./Instructions.module.css";

type Props = { ref: RefObject<HTMLDialogElement | null>; onClose: () => void };

export function Instructions({ ref, onClose }: Props) {
  // The native close event can arrive a frame after the next keyboard input.
  function dismiss() {
    ref.current?.close();
    onClose();
  }

  return (
    <dialog
      aria-labelledby="instructions-title"
      ref={ref}
      onCancel={onClose}
      className={styles.dialog}
      onClick={(event) => {
        if (event.target === ref.current) dismiss();
      }}
    >
      <div className={styles.inside}>
        <button className={styles.close} aria-label="Close" onClick={dismiss}>
          <svg viewBox="0 0 9 9" fill="currentColor" aria-hidden="true">
            <path d="M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v2H8v1H7v1H6v1h1v1h1v1h1v2H7V8H6V7H5V6H4v1H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0z" />
          </svg>
        </button>
        <h2 id="instructions-title"><Book />How to play</h2>
        <p>Use the clues to sort seven people by <strong>birth year</strong>, earliest on the left.</p>
        <PlacementExample />
        <p>Drag each person to a <strong>+</strong> or tap the <strong>+</strong> to place them. You have <strong>{Rules.SecondsPerFigure} seconds</strong> per person.</p>
        <details>
          <summary>More rules</summary>
          <p>Start with {Rules.MaxScore} points. Each wrong guess or timeout costs {Rules.MissCost} points.</p>
          <p>Try again if you miss. When time runs out, we place the person for you.</p>
          <p>Tab and Enter work too. The timer pauses while you read this.</p>
          <p>Play once a day. Seven new people arrive at midnight London time.</p>
        </details>
        <PlayButton onClick={dismiss}>Got it</PlayButton>
      </div>
    </dialog>
  );
}
