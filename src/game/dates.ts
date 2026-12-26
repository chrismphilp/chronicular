import type { Figure } from "./figures.ts";

export function displayDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function birthYear({ year, approximate }: Figure): string {
  let date = String(year);
  if (year < 0) date = `${Math.abs(year)} BCE`;
  if (approximate) return `c. ${date}`;
  return date;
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
