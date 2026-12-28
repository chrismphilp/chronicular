import type { ReactNode, RefObject, SyntheticEvent } from "react";
import styles from "./Dialog.module.css";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  labelledBy: string;
  closeLabel: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
};

export function Dialog({ ref, labelledBy, closeLabel, onClose, className = "", children }: Props) {
  // Native close events can arrive after the next keyboard input.
  function dismiss() {
    ref.current?.close();
    onClose();
  }

  function dismissFromDialog(event: SyntheticEvent<HTMLDialogElement>) {
    // Ignore events from nested dialogs and clicks inside the panel.
    if (event.target === event.currentTarget) {
      dismiss();
    }
  }

  return (
    <dialog
      aria-labelledby={labelledBy}
      ref={ref}
      onCancel={dismissFromDialog}
      onClick={dismissFromDialog}
      className={`${styles.dialog} ${className}`}
    >
      <button className={styles.close} aria-label={closeLabel} onClick={dismiss}>
        <svg viewBox="0 0 9 9" fill="currentColor" aria-hidden="true">
          <path d="M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v2H8v1H7v1H6v1h1v1h1v1h1v2H7V8H6V7H5V6H4v1H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0z" />
        </svg>
      </button>
      {children}
    </dialog>
  );
}
