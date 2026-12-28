import { checkFigure } from "./checkFigure.ts";
import { Rules, type Puzzle } from "./puzzle.ts";

export function parsePuzzle(record: unknown, date: string): Puzzle {
  const puzzle = record as Puzzle;

  if (puzzle?.date !== date) {
    throw new Error(`Expected a puzzle for ${date}`);
  }

  const { lineup: cast } = puzzle;

  if (!Array.isArray(cast) || cast.length !== Rules.Figures) {
    throw new Error(`${date} needs ${Rules.Figures} figures`);
  }

  for (const person of cast) {
    checkFigure(person, date);
  }

  const ids = new Set(cast.map((person) => person.id));
  const years = new Set(cast.map((person) => person.yearOfBirth));

  if (ids.size !== cast.length || years.size !== cast.length) {
    throw new Error(`${date} needs distinct figures and birth years`);
  }

  return puzzle;
}
