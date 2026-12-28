import { checkFigure } from "../game/checkFigure.ts";
import type { Figure } from "../game/figures.ts";
import { Rules } from "../game/puzzle.ts";
import { requestSignal } from "../request.ts";
import { validLabel, type Portrait } from "./portraits.ts";

// Cached indexes and profiles from previous versions contain short IDs.
const collectionVersion = "3";

async function readJSON(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    signal: requestSignal(signal),
    credentials: "omit",
  });

  if (!response.ok) {
    throw new Error("Could not load collection");
  }

  return response.json();
}

export async function fetchIndex(year: string, signal: AbortSignal) {
  const index: unknown = await readJSON(`/api/collection/index?year=${year}&v=${collectionVersion}`, signal);

  if (!Array.isArray(index) || !index.every(validLabel)) {
    throw new Error("Invalid name index");
  }

  return index;
}

export async function fetchPastPuzzle(date: string, signal: AbortSignal) {
  const data = await readJSON(`/api/collection?date=${date}&v=${collectionVersion}`, signal);
  const labels: unknown = data?.lineup;

  if (
    data?.date !== date ||
    !Array.isArray(labels) ||
    labels.length !== Rules.Figures ||
    !labels.every(validLabel)
  ) {
    throw new Error("Invalid past puzzle");
  }

  return { date, labels };
}

export async function fetchProfile({ date, id }: Portrait, signal: AbortSignal): Promise<Figure> {
  const params = new URLSearchParams({ date, v: collectionVersion, id });
  const person: unknown = await readJSON(`/api/collection?${params}`, signal);

  checkFigure(person, date);

  if (person.id !== id) {
    throw new Error("Unexpected portrait");
  }

  return person;
}
