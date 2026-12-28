import { StorageKey } from "../storageKey.ts";
import { canonicalId } from "../game/figureId.ts";
import type { Figure } from "../game/figures.ts";
import { validDate } from "../game/dates.ts";
import { Rules } from "../game/puzzle.ts";
import { validLabel, type Label } from "./portraits.ts";

type Day = { ids?: string[]; stars: boolean[] };
type Collection = { days: Record<string, Day>; legacy?: boolean };

// Names live in this tab. Only IDs and first-try awards are saved between games.
const labels = new Map<string, Label>();
let unsaved: Collection | undefined;

export function collectionAvailable() {
  return !unsaved;
}

export function labelFor(id: string) {
  return labels.get(id);
}

export function rememberLabels(entries: Label[]) {
  for (const label of entries) {
    labels.set(label[0], label);
  }
}

// A label from the actual puzzle takes precedence over a cached name.
export function rememberMissingLabel(label: Label) {
  if (!labels.has(label[0])) {
    labels.set(label[0], label);
  }
}

function readSavedLabels(people: Record<string, Figure>) {
  for (const [key, person] of Object.entries(people)) {
    const label = [canonicalId(key), person?.name, person?.sprites?.standing];

    if (validLabel(label)) {
      rememberMissingLabel(label);
    }
  }
}

function validIds(ids: unknown): ids is string[] {
  return (
    Array.isArray(ids) &&
    ids.length === Rules.Figures &&
    ids.every((id) => typeof id === "string" && id.length > 0)
  );
}

export function loadCollection(): Collection {
  if (unsaved) {
    return unsaved;
  }

  const result: Collection = { days: {} };

  try {
    const raw = localStorage.getItem(StorageKey.Collection);

    if (!raw) {
      return result;
    }

    const data: Collection & { people?: Record<string, Figure> } = JSON.parse(raw);

    if (data.people) {
      readSavedLabels(data.people);
      result.legacy = true;
    }

    for (const [date, day] of Object.entries(data.days)) {
      if (!validDate(date) || !Array.isArray(day?.stars)) {
        continue;
      }

      const stars = day.stars.slice(0, Rules.Figures).map((earned) => earned === true);
      const { ids } = day;

      result.days[date] = { stars };

      if (!validIds(ids)) {
        continue;
      }

      if (ids.some((id) => canonicalId(id) !== id)) {
        result.legacy = true;
        result.days[date].ids = ids.map(canonicalId);

        continue;
      }

      result.days[date].ids = ids;
    }

    return result;
  } catch {
    return result;
  }
}

export function saveCollection({ days }: Collection) {
  try {
    localStorage.setItem(StorageKey.Collection, JSON.stringify({ days }));
    unsaved = undefined;
  } catch {
    unsaved = { days };
  }
}

// Write the smaller representation only after the old days have been read.
export function compactCollection() {
  const collection = loadCollection();

  if (collection.legacy) {
    saveCollection(collection);
  }
}
