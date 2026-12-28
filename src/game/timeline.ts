import type { Figure } from "./figures.ts";

export function inBirthOrder(figures: readonly Figure[]) {
  return figures.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);
}

export function birthPosition(timeline: readonly Figure[], person: Figure) {
  return timeline.filter((other) => other.yearOfBirth < person.yearOfBirth).length;
}
