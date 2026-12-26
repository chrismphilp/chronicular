import type { ComponentProps, ReactNode } from "react";
import styles from "./PlayButton.module.css";

type Props = ComponentProps<"button"> & { icon?: ReactNode };

export function PlayButton({ children, icon, ...props }: Props) {
  return (
    <button className={styles.button} {...props}>
      {icon ?? (
        <svg aria-hidden="true" viewBox="0 0 9 11" fill="currentColor">
          <path d="M0 0h2v1h2v1h1v1h2v1h2v3H7v1H5v1H4v1H2v1H0z" />
        </svg>
      )}
      {children}
    </button>
  );
}
