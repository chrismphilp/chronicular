import { readHistory } from "../game/history.ts";
import { Rules } from "../game/puzzle.ts";
import { fetchIndex, fetchPastPuzzle } from "./api.ts";
import { loadCollection, rememberLabels, rememberMissingLabel, saveCollection } from "./storage.ts";

const batchSize = 4;

async function loadIndex(year: string, signal: AbortSignal) {
  const index = await fetchIndex(year, signal);

  if (!signal.aborted) {
    index.forEach(rememberMissingLabel);
  }
}

// Bound both requests and synchronous writes when upgrading a long history.
export async function restorePortraits(years: string[], dates: string[], signal: AbortSignal) {
  for (let i = 0; i < years.length && !signal.aborted; i += batchSize) {
    await Promise.allSettled(years.slice(i, i + batchSize).map((year) => loadIndex(year, signal)));
  }

  for (let i = 0; i < dates.length && !signal.aborted; i += batchSize) {
    const batch = dates.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map((date) => fetchPastPuzzle(date, signal)));

    if (signal.aborted) {
      return;
    }

    const collection = loadCollection();
    const { scores } = readHistory();
    let changed = false;

    for (const result of results) {
      if (result.status === "rejected") {
        continue;
      }

      const { date, labels } = result.value;

      if (scores[date] === undefined || collection.days[date]?.ids) {
        continue;
      }

      rememberLabels(labels);
      const stars =
        collection.days[date]?.stars ?? Array(Rules.Figures).fill(scores[date] === Rules.MaxScore);

      collection.days[date] = { ids: labels.map(([id]) => id), stars };
      changed = true;
    }

    if (changed) {
      saveCollection(collection);
    }
  }
}
