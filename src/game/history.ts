import { StorageKey } from "./completion.ts";
import { Rules } from "./puzzle.ts";
import { pointsFor, type Completion } from "./score.ts";

type DailyScores = Record<string, number>;

export function validDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date;
}

export function parseScores(item: string | null): DailyScores {
  if (!item) return {};
  try {
    const scores: unknown = JSON.parse(item);
    if (!scores || typeof scores !== "object" || Array.isArray(scores)) return {};
    return Object.fromEntries(Object.entries(scores).filter(([date, points]) =>
      validDate(date) && Number.isInteger(points) && points >= 0 && points <= Rules.MaxScore
      && points % Rules.MissCost === 0,
    ));
  } catch {
    return {};
  }
}

// Keep completed days for this tab if storage is blocked or full.
let unsaved: DailyScores = {};

function loadScores() {
  const saved = parseScores(localStorage.getItem(StorageKey.History));
  return { ...saved, ...unsaved };
}

export function readHistory() {
  try {
    return { scores: loadScores(), available: Object.keys(unsaved).length === 0 };
  } catch {
    return { scores: unsaved, available: false };
  }
}

export function recordScore(result: Completion) {
  if (!validDate(result.date)) return;
  const points = pointsFor(result, Rules.Figures);
  try {
    const scores = loadScores();
    if (scores[result.date] === points && Object.keys(unsaved).length === 0) return;
    scores[result.date] = points;
    localStorage.setItem(StorageKey.History, JSON.stringify(scores));
    unsaved = {};
  } catch {
    unsaved = { ...unsaved, [result.date]: points };
  }
}

export function scoreHistory(scores: DailyScores, today: string) {
  const days = Object.keys(scores).filter((date) => date <= today).sort();
  let total = 0;
  let current = 0;
  let longest = 0;
  let last = -Infinity;
  for (const date of days) {
    // ISO dates are calendar labels. London clock changes don't affect the gap.
    const day = Date.parse(date) / 86_400_000;
    if (day !== last + 1) current = 0;
    current++;
    longest = Math.max(longest, current);
    last = day;
    total += scores[date];
  }

  // Yesterday's streak is still live until today's puzzle closes.
  if (Date.parse(today) / 86_400_000 > last + 1) current = 0;
  let average: number | null = null;
  if (days.length) average = Math.round(total / days.length);
  return { days: days.reverse(), average, current, longest };
}
