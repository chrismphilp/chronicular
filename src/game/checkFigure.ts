import { Pose } from "../art/sprites.ts";
import { DeathQualifier } from "./dates.ts";
import { validFigureId } from "./figureId.ts";
import type { Figure } from "./figures.ts";
import { Rules } from "./puzzle.ts";

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function checkSprite(path: unknown, pose: string, name: string) {
  if (!hasText(path) || !path.startsWith("/art/figures/")) {
    throw new Error(`${name} needs a local ${pose} sprite`);
  }
}

export function checkFigure(value: unknown, source: string): asserts value is Figure {
  const person = value as Figure;

  if (!hasText(person?.id) || !hasText(person.name) || !Number.isInteger(person.yearOfBirth)) {
    throw new Error(`${source} needs an ID, name and integer birth year for each figure`);
  }

  if (!validFigureId(person.id)) {
    throw new Error(`${source} needs a descriptive, hyphenated figure ID for ${person.name}`);
  }

  if (person.approximate !== undefined && typeof person.approximate !== "boolean") {
    throw new Error(`${person.name} needs a boolean for approximate`);
  }

  const { yearOfDeath, deathQualifier } = person;

  if (
    yearOfDeath !== undefined &&
    (!Number.isInteger(yearOfDeath) || yearOfDeath === 0 || yearOfDeath < person.yearOfBirth)
  ) {
    throw new Error(`${person.name} has an invalid death year`);
  }

  if (
    deathQualifier !== undefined &&
    (yearOfDeath === undefined || !Object.values(DeathQualifier).includes(deathQualifier))
  ) {
    throw new Error(`${person.name} has an invalid death qualifier`);
  }

  const { facts, sprites } = person;

  if (
    !Array.isArray(facts) ||
    facts.length !== Rules.FactsPerFigure ||
    !facts.every(hasText) ||
    new Set(facts).size !== facts.length
  ) {
    throw new Error(`${person.name} needs three facts`);
  }

  for (const pose of Object.values(Pose)) {
    checkSprite(sprites?.[pose], pose, person.name);
  }

  if (sprites.placement !== undefined) {
    checkSprite(sprites.placement, "placement", person.name);
  }
}
