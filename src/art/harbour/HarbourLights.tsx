import styles from "./HarbourLights.module.css";

export function HarbourLights() {
  return (
    <div className={styles.lights}>
      <svg className={styles.temple} viewBox="-32 -37 64 12">
        <path className={styles.blink} d="M-25-30h3v3h-3ZM-5-30h3v3h-3ZM15-30h3v3h-3Z"/>
        <path className={styles.spark} d="M-18-31h2v5h-2ZM-20-29h6v1h-6ZM27-34h2v6h-2ZM25-32h6v2h-6Z"/>
      </svg>
      <svg className={styles.tower} viewBox="-10 -92 20 64">
        <path className={styles.spark} d="M-1-91H1V-79H-1ZM-6-86H6V-84H-6Z"/>
        <path className={styles.blink} d="M1-65h2v2H1ZM-5-51h2v2h-2ZM5-37h2v2H5ZM-5-31h3v3h-3Z"/>
      </svg>
      <svg className={styles.windows} viewBox="20 -43 14 32">
        <path className={styles.blink} d="M26-42h2v4h-2ZM21-28h2v4h-2Z"/>
        <path className={styles.blink} d="M31-35h2v4h-2ZM26-21h2v4h-2Z"/>
      </svg>
    </div>
  );
}
