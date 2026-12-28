import { useEffect, useState } from "react";
import { StorageKey } from "@/storageKey";
import { readCollection } from "./library";
import { restorePortraits } from "./restore";
import { compactCollection } from "./storage";

export function useCollection(date: string) {
  const [{ portraits, missing, years, available, legacy }, setCollection] = useState(() =>
    readCollection(date)
  );
  const [failed, setFailed] = useState(false);
  const loading = !failed && Boolean(missing.length || years.length);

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
    if (legacy) {
      compactCollection();
    }

    if (!loading) {
      return;
    }

    const controller = new AbortController();

    restorePortraits(years, missing, controller.signal).then(() => {
      if (controller.signal.aborted) {
        return;
      }

      const updated = readCollection(date);

      setFailed(updated.missing.length + updated.years.length > 0);
      setCollection(updated);
    });

    return () => controller.abort();
  }, [date, years, missing, loading, legacy]);

  function retry() {
    setFailed(false);
  }

  return { portraits, available, loading, failed, retry };
}
