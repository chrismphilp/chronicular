import type { RefObject } from "react";
import { Rules, usesOvertime } from "@/game/puzzle";
import { Book } from "@/art/Book";
import { Dialog } from "./Dialog";
import { PlacementExample } from "./PlacementExample";
import { PlayButton } from "./PlayButton";
import styles from "./Instructions.module.css";

type Props = { date: string; ref: RefObject<HTMLDialogElement | null>; onClose: () => void };

export function Instructions({ date, ref, onClose }: Props) {
  const overtime = usesOvertime(date);

  return (
    <Dialog
      ref={ref}
      labelledBy="instructions-title"
      closeLabel="Close"
      onClose={onClose}
      className={styles.dialog}
    >
      <div className={styles.inside} data-nosnippet="">
        <h2 id="instructions-title">
          <Book />
          How to play
        </h2>
        <p>
          Use the clues to sort seven people by <strong>birth year</strong>, earliest on the left.
        </p>
        <PlacementExample />
        <p>
          Tap a <strong>+</strong> or drag the person to it. Take your time with the first person. After that,
          you have <strong>{Rules.SecondsPerFigure} seconds</strong> each{overtime && " before overtime"}.
        </p>
        <details>
          <summary>More rules</summary>
          <p>
            You start with {Rules.MaxScore} points. Each wrong guess costs {Rules.MissCost} points.
          </p>
          {overtime && (
            <p>
              At zero, you lose {Rules.MissCost} points once. Keep trying without a timer until you place the
              person.
            </p>
          )}
          {!overtime && (
            <p>
              Try again if you miss. At zero, you lose {Rules.MissCost} points and the person is placed for
              you.
            </p>
          )}
        </details>
        <PlayButton onClick={() => ref.current?.requestClose()}>Got it</PlayButton>
      </div>
    </Dialog>
  );
}
