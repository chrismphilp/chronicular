import type { KeyboardEvent } from "react";
import styles from "./Collection.module.css";

const alphabet = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

type Props = {
  query: string;
  filtering: boolean;
  letter: string;
  letters: ReadonlySet<string>;
  searchByName: (value: string) => void;
  filterByLetter: (initial: string) => void;
};

export function CollectionFilters({
  query,
  filtering,
  letter,
  letters,
  searchByName,
  filterByLetter,
}: Props) {
  function clearSearch(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && filtering) {
      event.preventDefault();
      filterByLetter("");
    }
  }

  return (
    <>
      <div className={styles.tools}>
        <label className={styles.search}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M3 0h6v1h2v2h1v6h-1v1h1v1h1v1h1v1h1v1h1v2h-3v-1h-1v-1h-1v-1h-1v-1H9v-1H8v1H3v-1H1V9H0V3h1V1h2zM4 2v1H3v1H2v4h1v1h1v1h4V9h1V8h1V4H9V3H8V2z"
            />
          </svg>
          <input
            type="search"
            aria-label="Search collection"
            placeholder="Search by name"
            value={query}
            onChange={(event) => searchByName(event.target.value)}
            onKeyDown={clearSearch}
          />
        </label>
        <button aria-pressed={!filtering} onClick={() => filterByLetter("")}>
          All
        </button>
      </div>
      <div className={styles.letters} role="group" aria-label="Filter by first letter">
        {alphabet.map((initial) => (
          <button
            key={initial}
            disabled={!letters.has(initial)}
            aria-pressed={letter === initial}
            onClick={() => filterByLetter(initial)}
          >
            {initial}
          </button>
        ))}
      </div>
    </>
  );
}
