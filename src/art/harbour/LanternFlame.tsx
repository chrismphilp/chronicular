import styles from "./LanternFlame.module.css";

export function LanternFlame() {
  return (
    <svg className={styles.lamp} viewBox="0 0 80 80">
      <defs>
        <radialGradient id="candlelight">
          <stop stopColor="#ffe89a" stopOpacity=".9"/>
          <stop offset=".45" stopColor="#ffbc52" stopOpacity=".45"/>
          <stop offset="1" stopColor="#ff9e42" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle className={styles.glow} cx="48.5" cy="17" r="11" fill="url(#candlelight)"/>
      {/* The burner sits on the sill of the front pane in winter-banks.svg. */}
      <path fill="#753e2b" d="M46 20H48V19H49V20H51V21H46Z"/>
      <path fill="#ff9129" d="M47 16H50V19H47Z"/>
      <path className={styles.tip} fill="#ffca47" d="M48 14H49V17H48Z"/>
      <path fill="#ffda57" d="M47 17H48V16H49V17H50V18H47Z"/>
      <path fill="#fffde1" d="M48 17H49V19H48Z"/>
    </svg>
  );
}
