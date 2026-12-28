import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { GoldStar } from "@/art/GoldStar";
import { FigureFacts } from "@/play/FigureFacts";
import { Dialog } from "@/ui/Dialog";
import { CollectionFilters } from "./CollectionFilters";
import { CollectionGrid } from "./CollectionGrid";
import type { Portrait } from "./portraits";
import { useCollection } from "./useCollection";
import { usePortraitSearch } from "./usePortraitSearch";
import styles from "./Collection.module.css";

type Props = {
  date: string;
  size: number;
  preparing: boolean;
  onReady: () => void;
  onClose: () => void;
};

export function Collection({ date, size, preparing, onReady, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Portrait>();
  const { portraits, available, loading, failed, retry } = useCollection(date);
  const { controls, matches, filterKey } = usePortraitSearch(portraits);

  const total = Math.max(size, portraits.length);
  const stars = useMemo(() => portraits.filter(({ starred }) => starred).length, [portraits]);
  let count = total;

  if (controls.filtering) {
    count = matches.length;
  }

  useLayoutEffect(() => {
    if (!preparing) {
      dialog.current?.showModal();
    }
  }, [preparing]);

  // Resolve missing names before laying out the totals, search tools and alphabetical rows.
  if (preparing && loading) {
    return null;
  }

  return (
    <Dialog
      ref={dialog}
      labelledBy="collection-title"
      closeLabel="Close collection"
      className={styles.dialog}
      onClose={onClose}
    >
      <div className={styles.panel}>
        <h2 id="collection-title">Collection</h2>
        <div className={styles.totals}>
          <span>
            {portraits.length} / {total} collected
          </span>
          <span>
            <GoldStar /> {stars} on first try
          </span>
        </div>
        {portraits.length > 0 && <CollectionFilters {...controls} />}
        {!portraits.length && !loading && !failed && <p>Finish a puzzle to unlock all seven portraits.</p>}
        {loading && <p role="status">Loading portraits…</p>}
        {failed && (
          <p role="status">
            Some portraits couldn’t load. <button onClick={retry}>Retry</button>
          </p>
        )}
        {!available && <p>Storage is unavailable. New portraits will only last in this tab.</p>}
        {controls.filtering && !matches.length && (
          <p role="status">No collected portraits match. Try another name.</p>
        )}
        {count > 0 && (
          <CollectionGrid
            key={filterKey}
            count={count}
            portraits={matches}
            onSelect={setSelected}
            preparing={preparing}
            onReady={onReady}
          />
        )}
        <span id="star-label" hidden>
          Gold star for a first try
        </span>
      </div>
      {selected && <FigureFacts key={selected.id} person={selected} onClose={() => setSelected(undefined)} />}
    </Dialog>
  );
}
