import { calendarDayNumber } from "./time.ts";
import { figures, type Figure } from "./figures.ts";

const harderRoundYears = { start: 1800, end: 1900 };

// Alternate disjoint pools so all seven change daily, even across New Year.
// Build them once on the server, keeping the harder 1800s rounds together.
function fromNineteenthCentury({ yearOfBirth }: Figure) {
  return yearOfBirth >= harderRoundYears.start && yearOfBirth < harderRoundYears.end;
}

const nineteenthCentury = figures.filter(fromNineteenthCentury);
const otherEras = figures.filter((person) => !fromNineteenthCentury(person));

export function poolForDay(date: string): readonly Figure[] {
  const dayNumber = calendarDayNumber(date);

  if (dayNumber % 2 === 0) {
    return otherEras;
  }

  return nineteenthCentury;
}
