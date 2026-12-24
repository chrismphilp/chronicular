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
