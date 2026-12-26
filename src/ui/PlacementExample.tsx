import styles from "./PlacementExample.module.css";

export function PlacementExample() {
  return (
    <svg
      className={styles.example}
      viewBox="0 0 360 198"
      role="img"
      aria-label="Abraham Lincoln was born in 1809. Drag him to the plus between 1769 and 1879, or tap that plus."
    >
      <defs>
        <g id="example-plus" stroke="var(--button-ink)" strokeWidth="3">
          <path d="M-12-12h24v24h-24z" />
          <path d="M-7 0H7M0-7V7" strokeWidth="4" />
        </g>
        <path id="example-cloud" d="M0 0v-4h9v-5h10v-5h22v5h6v5h12v4z" />
      </defs>

      <g fill="var(--shine)">
        <use href="#example-cloud" x="-8" y="35" />
        <use href="#example-cloud" x="143" y="50" />
        <use href="#example-cloud" x="305" y="26" />
      </g>
      <image href="/art/figures/napoleon-standing.png" x="64" y="17" width="54" height="60" />
      <image href="/art/figures/einstein-standing.png" x="242" y="17" width="54" height="60" />
      <path d="M10 86H350" stroke="currentColor" strokeWidth="3" />
      <path d="M8 86l8-7v14zM352 86l-8-7v14z" fill="currentColor" />
      <path d="M91 80l6 6-6 6-6-6zM269 80l6 6-6 6-6-6z" fill="var(--gold)" stroke="currentColor" strokeWidth="2" />
      <use href="#example-plus" x="39" y="86" fill="var(--cream)" />
      <use href="#example-plus" x="321" y="86" fill="var(--cream)" />
      <use href="#example-plus" transform="translate(180 86) scale(1.25)" fill="var(--gold)" />
      <g fill="currentColor" textAnchor="middle">
        <text x="91" y="114">1769</text>
        <text x="269" y="114">1879</text>
      </g>

      <image href="/art/figures/lincoln-standing.png" x="81" y="122" width="54" height="66" />
      <path d="M136 152h44v-34" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="6 4" />
      <path d="M180 107l-10 12h20z" fill="currentColor" />
      <g fill="currentColor">
        <text x="204" y="153" className={styles.name}>Abraham Lincoln</text>
        <text x="204" y="174">Born in 1809</text>
      </g>
    </svg>
  );
}
