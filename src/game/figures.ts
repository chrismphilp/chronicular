import { spritePaths, type SpritePaths } from "../art/sprites.ts";
import profiles from "../data/figures.json" with { type: "json" };
import { checkFigure } from "./checkFigure.ts";
import type { DeathQualifier } from "./dates.ts";

export type CatalogueId = keyof typeof profiles;

export type Figure = {
  id: string;
  name: string;
  yearOfBirth: number;
  approximate?: boolean;
  yearOfDeath?: number;
  deathQualifier?: DeathQualifier;
  facts: readonly [work: string, impact: string, trivia: string];
  sprites: SpritePaths;
};

// Preserve catalogue order. The daily draw selects figures by index.
export const figures: Figure[] = Object.entries(profiles).map(([id, profile]) => {
  const person = { ...profile, id, sprites: spritePaths(id) };

  checkFigure(person, "Automatic draw");

  return person;
});
