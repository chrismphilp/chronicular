import type { Figure } from "./figures.ts";

export enum DeathQualifier {
  Approximate = "approximate",
  Presumed = "presumed",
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
  if (year < 0) date = `${Math.abs(year)} BCE`;
  if (approximate) return `c. ${date}`;
  return date;
}

export function birthYear({ year, approximate }: Figure): string {
  return historicalYear(year, approximate);
}

export function lifespanLabel(person: Figure): string {
  const birth = birthYear(person);
  const { deathYear, deathQualifier } = person;
  if (deathYear === undefined) return `Born ${birth}`;

  let death = historicalYear(deathYear, deathQualifier === DeathQualifier.Approximate);
  if (deathYear > 0 && (person.year < 0 || deathYear < 100)) death += " CE";
  if (deathQualifier === DeathQualifier.Presumed) death += " (presumed)";
  return `Lived: ${birth} - ${death}`;
}

// The timeline is in birth order. No year zero separates 1 BCE and 1 CE.
export function closeBirths(timeline: readonly Figure[], placed?: Figure) {
  let closest = 4;
  let comparison: string | undefined;
  for (let i = 1; i < timeline.length; i++) {
    const earlier = timeline[i - 1];
    const later = timeline[i];
    if (placed && earlier !== placed && later !== placed) continue;
    let years = later.year - earlier.year;
    if (earlier.year < 0 && later.year > 0) years--;
    if (years >= closest) continue;
    closest = years;
    let gap = `${years} years`;
    if (years === 1) gap = "one year";
    if (earlier.approximate || later.approximate) gap = `about ${gap}`;
    comparison = `${earlier.name} was born ${gap} before ${later.name}.`;
  }
  return comparison;
}
