import { Theme, alternateTheme } from "./theme";
import styles from "./Header.module.css";

type Props = { theme: Theme; onTheme: (theme: Theme) => void };

export function ThemeButton({ theme, onTheme }: Props) {
  const next = alternateTheme[theme];
  const label = `Switch to ${next} mode`;

  return (
    <button className={styles.control} aria-label={label} title={label} onClick={() => onTheme(next)}>
      <svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
        {next === Theme.Dark && (
          <path d="M6 1h4v2H8v2H7v4h1v2h2v1h4v-1h2v2h-1v2h-2v1h-2v1H6v-1H4v-1H3v-2H2v-2H1V6h1V4h1V3h1V2h2zm7 0h1v2h2v1h-2v2h-1V4h-2V3h2zm-2 6h2v2h-2z" />
        )}
        {next === Theme.Light && (
          <path
            fill="var(--gold)"
            d="M8 0h2v3H8zm0 15h2v3H8zm7-7h3v2h-3zM0 8h3v2H0zm2-6h2v1h1v2H3V4H2zm12 0h2v2h-1v1h-2V3h1zM2 14h1v-1h2v2H4v1H2zm11-1h2v1h1v2h-2v-1h-1zM7 4h4v1h2v2h1v4h-1v2h-2v1H7v-1H5v-2H4V7h1V5h2z"
          />
        )}
      </svg>
    </button>
  );
}
