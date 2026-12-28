import type { Figure } from "./figures.ts";

export enum DeathQualifier {
  Approximate = "approximate",
  Presumed = "presumed",
}

export const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

const isoYearLength = 4;
const isoDateLength = 10;

export function calendarYear(date: string) {
  return date.slice(0, isoYearLength);
}

export function validDate(date: string) {
  return (
    isoDatePattern.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, isoDateLength) === date
  );
}

export function displayDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function historicalYear(year: number, approximate = false): string {
  let date = String(year);

  if (year < 0) {
    date = `${Math.abs(year)} BCE`;
  }

  if (approximate) {
    return `c. ${date}`;
  }

  return date;
}

export function birthYear({ yearOfBirth, approximate }: Figure): string {
  return historicalYear(yearOfBirth, approximate);
}

export function lifespanLabel(person: Figure): string {
  const birth = birthYear(person);
  const { yearOfDeath, deathQualifier } = person;

  if (yearOfDeath === undefined) {
    return `Born ${birth}`;
  }

  let death = historicalYear(yearOfDeath, deathQualifier === DeathQualifier.Approximate);

  if (yearOfDeath > 0 && (person.yearOfBirth < 0 || yearOfDeath < 100)) {
    death += " CE";
  }

  if (deathQualifier === DeathQualifier.Presumed) {
    death += " (presumed)";
  }

  return `Lived: ${birth} - ${death}`;
}

const maxCloseBirthYears = 3;

// The timeline is in birth order. No year zero separates 1 BCE and 1 CE.
export function closeBirths(timeline: readonly Figure[], placed?: Figure) {
  let closest = maxCloseBirthYears + 1;
  let comparison: string | undefined;

  for (let i = 1; i < timeline.length; i++) {
    const earlier = timeline[i - 1];
    const later = timeline[i];

    if (placed && earlier !== placed && later !== placed) {
      continue;
    }

    let years = later.yearOfBirth - earlier.yearOfBirth;

    if (earlier.yearOfBirth < 0 && later.yearOfBirth > 0) {
      years--;
    }

    if (years >= closest) {
      continue;
    }

    closest = years;
    let gap = `${years} years`;

    if (years === 1) {
      gap = "one year";
    }

    if (earlier.approximate || later.approximate) {
      gap = `about ${gap}`;
    }

    comparison = `${earlier.name} was born ${gap} before ${later.name}.`;
  }

  return comparison;
}
