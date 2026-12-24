import Image from "next/image";
import wordmark from "../../public/art/chronicular.svg";
import styles from "./Wordmark.module.css";

export function Wordmark() {
  return (
    <Image
      src={wordmark}
      width={211}
      height={34}
      alt="Chronicular"
      className={styles.wordmark}
      unoptimized
      preload
      fetchPriority="high"
    />
  );
}
