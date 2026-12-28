import { readdirSync, readFileSync } from "node:fs";
import retired from "../docs/sprites/retired.json" with { type: "json" };
import { figures, type Figure } from "../src/game/figures.ts";
import { parsePuzzle } from "../src/game/parsePuzzle.ts";

// A person's clues may change between puzzles. Their identity must stay the same.
export function registerFigure(people: Map<string, Figure>, person: Figure) {
  const previous = people.get(person.id);

  if (!previous) {
    people.set(person.id, person);

    return;
  }

  if (
    previous.name !== person.name ||
    previous.yearOfBirth !== person.yearOfBirth ||
    previous.approximate !== person.approximate ||
    previous.yearOfDeath !== person.yearOfDeath ||
    previous.deathQualifier !== person.deathQualifier
  ) {
    throw new Error(
      `Conflicting figure ID "${person.id}" for ${previous.name} (${previous.yearOfBirth}) and ${person.name} (${person.yearOfBirth})`
    );
  }
}

export function readCatalogue() {
  const people = new Map<string, Figure>();
  const archive = new Map(Object.entries(retired));
  const puzzles = [];

  for (const person of figures) {
    registerFigure(people, person);
  }

  for (const file of readdirSync("src/data/puzzles").sort()) {
    if (!file.endsWith(".json")) {
      continue;
    }

    const record = JSON.parse(readFileSync(`src/data/puzzles/${file}`, "utf8"));
    const puzzle = parsePuzzle(record, file.slice(0, -".json".length));

    puzzles.push(puzzle);

    for (const person of puzzle.lineup) {
      registerFigure(people, person);
    }
  }

  for (const [id, { name, yearOfBirth }] of archive) {
    const person = people.get(id);

    if (person && (name !== person.name || yearOfBirth !== person.yearOfBirth)) {
      throw new Error(`Figure ID "${id}" already belongs to ${name}`);
    }
  }

  return { people, puzzles, archive };
}
