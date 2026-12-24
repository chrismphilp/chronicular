import { figures, type Figure } from "./figures.ts";

export enum Rules {
  Figures = 7,
  MaxScore = 100,
  MissCost = 5,
}

export type Puzzle = {
  date: string;
  lineup: Figure[];
};

export function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export function displayDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// The day seeds a partial Fisher-Yates shuffle. The same UTC date produces
// the same order on every device without a stored puzzle or a server call.
export function dailyPuzzle(date: string): Puzzle {
  let seed = Date.parse(date) / 1000;
  const pool = [...figures];
  const lineup: Figure[] = [];

  for (let i = 0; i < Rules.Figures; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const index = Math.floor((seed / 2 ** 32) * pool.length);
    lineup.push(...pool.splice(index, 1));
  }

  return { date, lineup };
}
