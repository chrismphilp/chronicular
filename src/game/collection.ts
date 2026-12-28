import { StorageKey } from "./completion.ts";
import type { Figure } from "./figures.ts";
import { readHistory, validDate } from "./history.ts";
import { checkFigure } from "./parsePuzzle.ts";
import { portraitLabel, searchText, standingPath, validLabel, type Label } from "./portraits.ts";
import { Rules, type Puzzle } from "./puzzle.ts";
import { firstTry, pointsFor, type Completion } from "./score.ts";

type Day = { ids?: string[]; stars: boolean[] };
type Collection = { days: Record<string, Day>; legacy?: boolean };
export type Portrait = {
  id: string;
  name: string;
  standing: string;
  search: string;
  date: string;
  starred: boolean;
};

// Names live in this tab. Only IDs and first-try awards are saved between games.
const labels = new Map<string, Label>();
let latest: Puzzle | undefined;
let unsaved: Collection | undefined;

function load(): Collection {
  if (unsaved) return unsaved;
  const result: Collection = { days: {} };
  try {
    const raw = localStorage.getItem(StorageKey.Collection);
    if (!raw) return result;
    const data: Collection & { people?: Record<string, Figure> } = JSON.parse(raw);
    for (const [date, day] of Object.entries(data.days)) {
      if (!validDate(date) || !Array.isArray(day?.stars)) continue;
      const stars = day.stars.slice(0, Rules.Figures).map((earned) => earned === true);
      const { ids } = day;
      if (Array.isArray(ids) && ids.length === Rules.Figures && ids.every((id) => typeof id === "string" && id)) {
        result.days[date] = { ids, stars };
      } else {
        result.days[date] = { stars };
      }
    }
    // Older saves also contain full profiles. Reuse their labels on first open.
    if (data.people) {
      for (const [id, person] of Object.entries(data.people)) {
        const label = [id, person?.name, person?.sprites?.standing];
        if (validLabel(label) && !labels.has(id)) labels.set(id, label);
      }
    }
    return { ...result, legacy: Boolean(data.people) };
  } catch {
    return result;
  }
}

function save({ days }: Collection) {
  try {
    localStorage.setItem(StorageKey.Collection, JSON.stringify({ days }));
    unsaved = undefined;
  } catch {
    unsaved = { days };
  }
}

export function collect(result: Completion, puzzle?: Puzzle) {
  const date = result.date;
  if (!validDate(date)) return;
  if (puzzle?.date === date) {
    latest = puzzle;
    for (const person of puzzle.lineup) labels.set(person.id, portraitLabel(person));
  }
  const collection = load();
  if (collection.days[date]?.ids) {
    if (collection.legacy) save(collection);
    return;
  }
  const perfect = pointsFor(result, Rules.Figures) === Rules.MaxScore;
  let stars: boolean[] = Array(Rules.Figures).fill(perfect);
  if (result.turns?.length === Rules.Figures) stars = result.turns.map(firstTry);
  if (puzzle?.date === date) {
    collection.days[date] = { ids: puzzle.lineup.map(({ id }) => id), stars };
  } else if (!collection.days[date] && result.turns) {
    // The last receipt still has detail that older daily scores lack.
    collection.days[date] = { stars };
  } else return;
  save(collection);
}

export function readCollection(today: string) {
  const collection = load();
  const unlocked = new Map<string, Portrait>();
  const years = new Set<string>();
  for (const [date, day] of Object.entries(collection.days)) {
    if (date > today) continue;
    day.ids?.forEach((id, index) => {
      const label = labels.get(id);
      if (!label) {
        years.add(date.slice(0, 4));
        return;
      }
      const [, name, standing = standingPath(id)] = label;
      const previous = unlocked.get(id);
      const starred = Boolean(day.stars[index] || previous?.starred);
      let source = date;
      if (previous && previous.date > date) source = previous.date;
      unlocked.set(id, { id, name, standing, search: searchText(name), date: source, starred });
    });
  }
  const byName = new Intl.Collator("en-GB", { sensitivity: "base" });
  const portraits = [...unlocked.values()].sort((a, b) => byName.compare(a.name, b.name));
  const { scores } = readHistory();
  const missing = Object.keys(scores).filter((date) => date < today && !collection.days[date]?.ids);
  return { portraits, missing, years: [...years], legacy: collection.legacy, available: !unsaved };
}

async function readJSON(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]), credentials: "omit",
  });
  if (!response.ok) throw new Error("Could not load collection");
  return response.json();
}

async function loadIndex(year: string, signal: AbortSignal) {
  const index: unknown = await readJSON(`/api/collection/index?year=${year}`, signal);
  if (!Array.isArray(index) || !index.every(validLabel)) throw new Error("Invalid name index");
  for (const label of index) if (!labels.has(label[0])) labels.set(label[0], label);
}

async function pastPuzzle(date: string, signal: AbortSignal) {
  const data = await readJSON(`/api/collection?date=${date}`, signal);
  const lineup: unknown = data?.lineup;
  if (data?.date !== date || !Array.isArray(lineup) || lineup.length !== Rules.Figures || !lineup.every(validLabel)) {
    throw new Error("Invalid past puzzle");
  }
  return { date, lineup };
}

// Write the smaller representation only after the old days have been read.
export function compactCollection() {
  const collection = load();
  if (collection.legacy) save(collection);
}

// Bound both requests and synchronous writes when upgrading a long history.
export async function restorePortraits(years: string[], dates: string[], signal: AbortSignal) {
  const batchSize = 4;
  for (let i = 0; i < years.length && !signal.aborted; i += batchSize) {
    await Promise.allSettled(years.slice(i, i + batchSize).map((year) => loadIndex(year, signal)));
  }
  for (let i = 0; i < dates.length && !signal.aborted; i += batchSize) {
    const batch = dates.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map((date) => pastPuzzle(date, signal)));
    if (signal.aborted) return;
    const collection = load();
    const { scores } = readHistory();
    let changed = false;
    for (const result of results) {
      if (result.status === "rejected") continue;
      const { date, lineup } = result.value;
      if (scores[date] === undefined || collection.days[date]?.ids) continue;
      for (const label of lineup) labels.set(label[0], label);
      const stars = collection.days[date]?.stars ?? Array(Rules.Figures).fill(scores[date] === Rules.MaxScore);
      collection.days[date] = { ids: lineup.map(([id]) => id), stars };
      changed = true;
    }
    if (changed) save(collection);
  }
}

export function localProfile({ date, id }: Portrait) {
  if (latest?.date === date) return latest.lineup.find((person) => person.id === id);
}

export async function fetchProfile({ date, id }: Portrait, signal: AbortSignal): Promise<Figure> {
  // Profiles are cached for a day. Give the renamed date fields a fresh cache entry.
  const params = new URLSearchParams({ date, v: "2", id });
  const person = await readJSON(`/api/collection?${params}`, signal);
  checkFigure(person, date);
  if (person.id !== id) throw new Error("Unexpected portrait");
  return person;
}
