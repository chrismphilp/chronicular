import styles from "./PlayButton.module.css";

type Props = {
  onClick: () => void;
  children: string;
};

export function PlayButton({ onClick, children }: Props) {
  return (
    <button className={styles.button} onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 9 11" fill="currentColor">
        <path d="M0 0h2v1h2v1h1v1h2v1h2v3H7v1H5v1H4v1H2v1H0z" />
      </svg>
      {children}
    </button>
  );
}
