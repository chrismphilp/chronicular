import { figures, type Figure } from "./figures.ts";

// Alternate disjoint pools so all seven change daily, even across New Year.
// Build them once on the server, keeping the harder 1800s rounds together.
function fromNineteenthCentury({ yearOfBirth }: Figure) {
  return yearOfBirth >= 1800 && yearOfBirth < 1900;
}

const nineteenthCentury = figures.filter(fromNineteenthCentury);
const otherEras = figures.filter((person) => !fromNineteenthCentury(person));

export function poolForDay(date: string): readonly Figure[] {
  // The ISO date is a London calendar label, independent of the day's length.
  const dayNumber = Date.parse(date) / 86_400_000;
  if (dayNumber % 2 === 0) return otherEras;
  return nineteenthCentury;
}
