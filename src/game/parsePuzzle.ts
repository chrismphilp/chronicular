import { Pose } from "../art/sprites.ts";
import { DeathQualifier } from "./dates.ts";
import type { Figure } from "./figures.ts";
import { Rules, type Puzzle } from "./puzzle.ts";

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function checkSprite(path: unknown, pose: string, name: string) {
  if (!hasText(path) || !path.startsWith("/art/figures/")) {
    throw new Error(`${name} needs a local ${pose} sprite`);
  }
}

export function checkFigure(person: Figure, date: string) {
  if (!hasText(person?.id) || !hasText(person.name) || !Number.isInteger(person.yearOfBirth)) {
    throw new Error(`${date} needs an ID, name and integer birth year for each figure`);
  }
  if (person.approximate !== undefined && typeof person.approximate !== "boolean") {
    throw new Error(`${person.name} needs a boolean for approximate`);
  }
  const { yearOfDeath, deathQualifier } = person;
  if (yearOfDeath !== undefined && (!Number.isInteger(yearOfDeath) || yearOfDeath === 0 || yearOfDeath < person.yearOfBirth)) {
    throw new Error(`${person.name} has an invalid death year`);
  }
  if (deathQualifier !== undefined && (yearOfDeath === undefined || !Object.values(DeathQualifier).includes(deathQualifier))) {
    throw new Error(`${person.name} has an invalid death qualifier`);
  }
  const { facts, sprites } = person;
  if (!Array.isArray(facts) || facts.length !== 3 || !facts.every(hasText) || new Set(facts).size !== 3) {
    throw new Error(`${person.name} needs three facts`);
  }
  for (const pose of Object.values(Pose)) checkSprite(sprites?.[pose], pose, person.name);
  if (sprites.placement !== undefined) checkSprite(sprites.placement, "placement", person.name);
}

export function parsePuzzle(record: unknown, date: string): Puzzle {
  const puzzle = record as Puzzle;
  if (puzzle?.date !== date) throw new Error(`Expected a puzzle for ${date}`);

  const { lineup } = puzzle;
  if (!Array.isArray(lineup) || lineup.length !== Rules.Figures) {
    throw new Error(`${date} needs ${Rules.Figures} figures`);
  }
  for (const person of lineup) checkFigure(person, date);

  const ids = new Set(lineup.map((person) => person.id));
  const years = new Set(lineup.map((person) => person.yearOfBirth));
  if (ids.size !== lineup.length || years.size !== lineup.length) {
    throw new Error(`${date} needs distinct figures and birth years`);
  }
  return puzzle;
}
