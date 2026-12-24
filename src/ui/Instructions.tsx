import type { RefObject } from "react";
import { Rules } from "@/game/puzzle";
import { Hourglass } from "@/art/Hourglass";
import { PlayButton } from "./PlayButton";
import styles from "./Instructions.module.css";

type Props = { ref: RefObject<HTMLDialogElement | null> };

export function Instructions({ ref }: Props) {
  return (
    <dialog
      aria-labelledby="instructions-title"
      ref={ref}
      className={styles.dialog}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close();
      }}
    >
      <div className={styles.inside}>
        <button className={styles.close} aria-label="Close" onClick={() => ref.current?.close()}>
          <svg viewBox="0 0 9 9" fill="currentColor" aria-hidden="true">
            <path d="M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v2H8v1H7v1H6v1h1v1h1v1h1v2H7V8H6V7H5V6H4v1H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0z" />
          </svg>
        </button>
        <Hourglass />
        <h2 id="instructions-title">How to play</h2>
        <ol>
          <li>Place seven figures in birth order, earliest on the left and latest on the right.</li>
          <li>Drag the first figure to the <strong>+</strong>. Place the next one before, between or after the others.</li>
          <li>Start with {Rules.MaxScore} points. Each wrong guess costs {Rules.MissCost} points. Keep trying until all seven are in place.</li>
        </ol>
        <p>You can also tap a + or focus it with Tab and press Enter.</p>
        <PlayButton onClick={() => ref.current?.close()}>Got it</PlayButton>
      </div>
    </dialog>
  );
}
