import styles from "./RooftopSmoke.module.css";

export function RooftopSmoke() {
  return (
    <svg className={styles.plume} viewBox="0 0 40 40">
      <path className={styles.puff} d="M4 43V40H2V37H5V35H9V37H12V40H9V43Z"/>
      <path className={styles.puff} d="M3 43V39H1V37H4V36H8V38H11V41H7V43ZM10 34H12V36H10Z"/>
      <path className={styles.puff} d="M4 43V39H2V36H6V34H9V37H11V40H8V43ZM0 33H3V35H0Z"/>
    </svg>
  );
}
