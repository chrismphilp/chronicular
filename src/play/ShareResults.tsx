import { useEffect, useRef, useState } from "react";
import { PlayButton } from "@/ui/PlayButton";
import styles from "./ShareResults.module.css";

enum ShareStatus {
  Idle = "idle",
  Copied = "copied",
  Manual = "manual",
}

const copiedFeedbackMs = 2_500;

export function ShareResults({ text }: { text: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const manual = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState(ShareStatus.Idle);
  const copied = status === ShareStatus.Copied;

  useEffect(() => {
    if (status === ShareStatus.Manual) {
      manual.current?.showModal();
    }

    if (status !== ShareStatus.Copied) {
      return;
    }

    const timer = window.setTimeout(() => setStatus(ShareStatus.Idle), copiedFeedbackMs);

    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(ShareStatus.Copied);
    } catch {
      setStatus(ShareStatus.Manual);
    }
  }

  function closeManualCopy() {
    setStatus(ShareStatus.Idle);
    button.current?.focus({ preventScroll: true });
  }

  const icon = (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
      {copied && <path d="M0 8h3v2h2v2h1v-2h2V8h2V6h2V4h2V2h2v5h-2v2h-2v2h-2v2H8v2H4v-2H2v-2H0z" />}
      {!copied && <path fillRule="evenodd" d="M1 0h10v3H9V2H3v8h1v2H1zm4 4h10v12H5zm2 2v8h6V6z" />}
    </svg>
  );

  return (
    <div className={styles.share}>
      <PlayButton
        ref={button}
        icon={icon}
        onClick={copy}
        title="Copy results to clipboard"
        aria-live="polite"
      >
        {copied && "Copied!"}
        {!copied && "Share Results"}
      </PlayButton>
      {status === ShareStatus.Manual && (
        <dialog ref={manual} className={styles.dialog} aria-labelledby="copy-title" onClose={closeManualCopy}>
          <h2 id="copy-title">Copy results</h2>
          <p>Automatic copying is unavailable. Copy the text below.</p>
          <textarea
            aria-label="Results to copy"
            value={text}
            readOnly
            rows={5}
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
          />
          <form method="dialog">
            <button>Close</button>
          </form>
        </dialog>
      )}
    </div>
  );
}
