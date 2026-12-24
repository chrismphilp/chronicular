import { Book } from "@/art/Book";
import { Wordmark } from "@/art/Wordmark";
import styles from "./Title.module.css";

export function Title() {
  return (
    <div className={styles.title}>
      <div className={styles.ornament}>
        <Book />
      </div>
      <h1><Wordmark /></h1>
      <p>Seven figures. One timeline.</p>
    </div>
  );
}
