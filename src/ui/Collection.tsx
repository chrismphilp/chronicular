import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GoldStar } from "@/art/GoldStar";
import { compactCollection, readCollection, restorePortraits, type Portrait } from "@/game/collection";
import { StorageKey } from "@/game/completion";
import { searchText } from "@/game/portraits";
import { FigureFacts } from "@/play/FigureFacts";
import { CollectionGrid } from "./CollectionGrid";
import { Dialog } from "./Dialog";
import styles from "./Collection.module.css";

type Props = {
  date: string;
  size: number;
  preparing: boolean;
  onReady: () => void;
  onClose: () => void;
};
const alphabet = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

export function Collection({ date, size, preparing, onReady, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Portrait>();
  const [{ portraits, missing, years, available, legacy }, setCollection] = useState(() => readCollection(date));
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("");
  const loading = !failed && Boolean(missing.length || years.length);
  const total = Math.max(size, portraits.length);
  const term = searchText(query);
  const filtering = Boolean(letter || term);
  const letters = useMemo(() => new Set(portraits.map(({ search }) => search.charAt(0).toUpperCase())), [portraits]);
  const stars = useMemo(() => portraits.filter(({ starred }) => starred).length, [portraits]);
  const matches = useMemo(() => {
    if (letter) return portraits.filter(({ search }) => search.startsWith(letter.toLowerCase()));
    if (term) return portraits.filter(({ search }) => search.includes(term));
    return portraits;
  }, [portraits, letter, term]);
  let count = total;
  if (filtering) count = matches.length;

  useLayoutEffect(() => {
    if (!preparing) dialog.current?.showModal();
  }, [preparing]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!event.key || event.key === StorageKey.Collection) {
        setFailed(false);
        setCollection(readCollection(date));
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [date]);

  useEffect(() => {
    if (legacy) compactCollection();
    if (!loading) return;
    const controller = new AbortController();
    restorePortraits(years, missing, controller.signal).then(() => {
      if (controller.signal.aborted) return;
      const updated = readCollection(date);
      setFailed(updated.missing.length + updated.years.length > 0);
      setCollection(updated);
    });
    return () => controller.abort();
  }, [date, years, missing, loading, legacy]);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  function filterByLetter(initial: string) {
    setQuery("");
    setLetter(initial);
  }

  // Resolve missing names before laying out the totals, search tools and alphabetical rows.
  if (preparing && loading) return null;

  return (
    <Dialog
      ref={dialog}
      labelledBy="collection-title"
      closeLabel="Close collection"
      className={styles.dialog}
      onDismiss={dismiss}
    >
      <div className={styles.panel}>
        <h2 id="collection-title">Collection</h2>
        <div className={styles.totals}>
          <span>{portraits.length} / {total} collected</span>
          <span><GoldStar /> {stars} on first try</span>
        </div>
        {portraits.length > 0 && (
          <>
            <div className={styles.tools}>
              <label className={styles.search}>
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 0h6v1h2v2h1v6h-1v1h1v1h1v1h1v1h1v1h1v2h-3v-1h-1v-1h-1v-1h-1v-1H9v-1H8v1H3v-1H1V9H0V3h1V1h2zM4 2v1H3v1H2v4h1v1h1v1h4V9h1V8h1V4H9V3H8V2z" />
                </svg>
                <input
                  type="search" aria-label="Search collection" placeholder="Search by name"
                  value={query} onChange={(event) => { setLetter(""); setQuery(event.target.value); }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && filtering) {
                      event.preventDefault();
                      filterByLetter("");
                    }
                  }}
                />
              </label>
              <button aria-pressed={!filtering} onClick={() => filterByLetter("")}>All</button>
            </div>
            <div className={styles.letters} role="group" aria-label="Filter by first letter">
              {alphabet.map((initial) => (
                <button
                  key={initial} disabled={!letters.has(initial)} aria-pressed={letter === initial}
                  onClick={() => filterByLetter(initial)}
                >
                  {initial}
                </button>
              ))}
            </div>
          </>
        )}
        {!portraits.length && !loading && !failed && <p>Finish a puzzle to unlock all seven portraits.</p>}
        {loading && <p role="status">Loading portraits…</p>}
        {failed && <p role="status">Some portraits couldn’t load. <button onClick={() => setFailed(false)}>Retry</button></p>}
        {!available && <p>Storage is unavailable. New portraits will only last in this tab.</p>}
        {filtering && !matches.length && <p role="status">No collected portraits match. Try another name.</p>}
        {count > 0 && (
          <CollectionGrid
            key={letter + "/" + term} count={count} portraits={matches} onSelect={setSelected}
            preparing={preparing} onReady={onReady}
          />
        )}
        <span id="star-label" hidden>Gold star for a first try</span>
      </div>
      {selected && <FigureFacts key={selected.id} person={selected} onClose={() => setSelected(undefined)} />}
    </Dialog>
  );
}
