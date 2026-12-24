import { figures, Person, type Figure } from "./figures.ts";

// Alternate disjoint pools so all seven change daily, even across New Year.
// Build them once on the server, keeping the harder 1800s rounds together.
function fromNineteenthCentury({ year }: Figure) {
  return year >= 1800 && year < 1900;
}

const nineteenthCentury = figures.filter(fromNineteenthCentury);
const otherEras = figures.filter((person) => !fromNineteenthCentury(person));

function selection(...people: Person[]) {
  const ids = new Set(people);
  return figures.filter(({ id }) => ids.has(id));
}

const featured = new Map<string, readonly Figure[]>([
  ["2026-12-24", selection(
    Person.Hitler,
    Person.Churchill,
    Person.Gandhi,
    Person.Pasteur,
    Person.Ford,
    Person.Tesla,
    Person.Nightingale,
  )],
]);

export function poolForDay(date: string): readonly Figure[] {
  const special = featured.get(date);
  if (special) return special;

  // The ISO date is a London calendar label, independent of the day's length.
  const dayNumber = Date.parse(date) / 86_400_000;
  if (dayNumber % 2 === 0) return otherEras;
  return nineteenthCentury;
}
