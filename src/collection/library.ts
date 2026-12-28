import { standingPath } from "../art/sprites.ts";
import { calendarYear, validDate } from "../game/dates.ts";
import { readHistory } from "../game/history.ts";
import { Rules, type Puzzle } from "../game/puzzle.ts";
import { firstTry, pointsFor, type Completion } from "../game/score.ts";
import { portraitLabel, searchText, type Portrait } from "./portraits.ts";
import { collectionAvailable, labelFor, loadCollection, rememberLabels, saveCollection } from "./storage.ts";

let latest: Puzzle | undefined;

export function localProfile({ date, id }: Portrait) {
  if (latest?.date === date) {
    return latest.lineup.find((person) => person.id === id);
  }
}

function earnedStars(result: Completion): boolean[] {
  if (result.turns?.length === Rules.Figures) {
    return result.turns.map(firstTry);
  }

  // With only a total score, we can award stars reliably for a perfect game.
  const perfect = pointsFor(result, Rules.Figures) === Rules.MaxScore;

  return Array(Rules.Figures).fill(perfect);
}

export function collect(result: Completion, puzzle?: Puzzle) {
  const { date } = result;
  const matchesPuzzle = puzzle?.date === date;

  if (!validDate(date)) {
    return;
  }

  if (matchesPuzzle) {
    latest = puzzle;
    rememberLabels(puzzle.lineup.map(portraitLabel));
  }

  const collection = loadCollection();

  if (collection.days[date]?.ids) {
    if (collection.legacy) {
      saveCollection(collection);
    }

    return;
  }

  if (!matchesPuzzle && (collection.days[date] || !result.turns)) {
    return;
  }

  // Older receipts can restore first tries before we know the people for that date.
  collection.days[date] = { stars: earnedStars(result) };

  if (matchesPuzzle) {
    collection.days[date].ids = puzzle.lineup.map(({ id }) => id);
  }

  saveCollection(collection);
}

export function readCollection(today: string) {
  const collection = loadCollection();
  const unlocked = new Map<string, Portrait>();
  const years = new Set<string>();

  for (const [date, day] of Object.entries(collection.days)) {
    if (date > today) {
      continue;
    }

    day.ids?.forEach((id, index) => {
      const label = labelFor(id);

      if (!label) {
        years.add(calendarYear(date));

        return;
      }

      const [, name, standing = standingPath(id)] = label;
      const previous = unlocked.get(id);
      const starred = Boolean(day.stars[index] || previous?.starred);
      let source = date;

      if (previous && previous.date > date) {
        source = previous.date;
      }

      unlocked.set(id, { id, name, standing, search: searchText(name), date: source, starred });
    });
  }

  const byName = new Intl.Collator("en-GB", { sensitivity: "base" });
  const portraits = [...unlocked.values()].sort((a, b) => byName.compare(a.name, b.name));
  const { scores } = readHistory();
  const missing = Object.keys(scores).filter((date) => date < today && !collection.days[date]?.ids);

  return {
    portraits,
    missing,
    years: [...years],
    legacy: collection.legacy,
    available: collectionAvailable(),
  };
}
