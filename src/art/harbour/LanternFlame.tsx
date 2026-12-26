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
      <circle className={styles.glow} cx="49" cy="16" r="15" fill="url(#candlelight)"/>
      <g className={styles.flame}>
        <path fill="#ff8827" d="M46 20V18H45V16H47V14H48V12H49V15H50V17H51V19H50V20Z"/>
        <path fill="#ffdb56" d="M46 19V17H47V16H48V14H49V17H50V20H47V19Z"/>
        <path fill="#fffde1" d="M47 20V18H48V16H49V20Z"/>
      </g>
      <path fill="#8d472d" d="M46 20H50V21H46Z"/>
    </svg>
  );
}
