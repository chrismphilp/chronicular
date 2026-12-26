import type { Figure, Person } from "@/game/figures";

export enum Pose {
  Standing = "standing",
  Seated = "seated",
}

export type SpritePaths = Record<Pose, string>;

export function spritePaths(person: Person): SpritePaths {
  return {
    seated: `/art/figures/${person}-seated.png`,
    standing: `/art/figures/${person}-standing.png`,
  };
}

export function preloadSprites(lineup: readonly Figure[]) {
  for (const { sprites } of lineup) {
    for (const pose of Object.values(Pose)) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = sprites[pose];
    }
  }
}
