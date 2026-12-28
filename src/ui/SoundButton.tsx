import type { ReactNode } from "react";

type Props = {
  sound: boolean;
  toggleSound: () => void;
  className?: string;
  children?: ReactNode;
};

export function SoundButton({ sound, toggleSound, className, children }: Props) {
  let title = "Enable sound effects";

  if (sound) {
    title = "Mute sound effects";
  }

  return (
    <button
      className={className}
      aria-label="Sound effects"
      aria-pressed={sound}
      title={title}
      onClick={toggleSound}
    >
      <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        <path d="M1 6h3V5h1V4h1V3h1V2h2v14H7v-1H6v-1H5v-1H4v-1H1z" />
        {sound && (
          <path d="M11 6h2v1h1v4h-1v1h-2v-2h1V8h-1zm3-3h2v2h1v2h1v4h-1v2h-1v2h-2v-3h1v-2h1V8h-1V6h-1z" />
        )}
        {!sound && (
          <path d="M11 6h2v1h1v1h1V7h1V6h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-1h1V9h-1V8h-1z" />
        )}
      </svg>
      {children}
    </button>
  );
}
