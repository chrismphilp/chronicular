import type { RefObject } from "react";
import { Rules } from "@/game/puzzle";
import { Book } from "@/art/Book";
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
        <Book />
        <h2 id="instructions-title">How to play</h2>
        <ol>
          <li>Sort seven people by <strong>birth year</strong>. Earliest goes on the left, latest on the right.</li>
          <li>Drag the person to a <strong>+</strong> or tap it. Use the clues and the years already on the timeline.</li>
          <li>You have <strong>{Rules.SecondsPerFigure} seconds</strong> per person. Guess again if you miss. When time runs out, we place them for you.</li>
          <li>Start with {Rules.MaxScore} points. Lose {Rules.MissCost} for each wrong guess or timeout.</li>
          <li>Play once a day. Seven new people arrive at <strong>midnight London time</strong>.</li>
        </ol>
        <p>Tab and Enter work too. The timer pauses while you read this.</p>
        <PlayButton onClick={dismiss}>Got it</PlayButton>
      </div>
    </dialog>
  );
}
