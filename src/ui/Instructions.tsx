import type { RefObject } from "react";
import { Rules } from "@/game/puzzle";
import { Book } from "@/art/Book";
import { Dialog } from "./Dialog";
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
    <Dialog ref={ref} labelledBy="instructions-title" closeLabel="Close" onDismiss={dismiss} className={styles.dialog}>
      <div className={styles.inside} data-nosnippet="">
        <h2 id="instructions-title"><Book />How to play</h2>
        <p>Use the clues to sort seven people by <strong>birth year</strong>, earliest on the left.</p>
        <PlacementExample />
        <p>Tap a <strong>+</strong> or drag the person to it. Take your time with the first person. After that, you have <strong>{Rules.SecondsPerFigure} seconds</strong> each.</p>
        <details>
          <summary>More rules</summary>
          <p>You start with {Rules.MaxScore} points. Each wrong guess or timeout costs {Rules.MissCost} points.</p>
          <p>Try again if you miss. When time runs out, the individual is placed for you.</p>
        </details>
        <PlayButton onClick={dismiss}>Got it</PlayButton>
      </div>
    </Dialog>
  );
}
