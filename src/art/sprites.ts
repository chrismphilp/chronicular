import type { Figure, Person } from "@/game/figures";

export enum Pose {
  Standing = "standing",
  Seated = "seated",
}

export enum Placement {
  Play = "play",
  Hold = "hold",
}

export type SpritePaths = Record<Pose, string> & {
  placement?: string;
};

export function spritePaths(person: Person): SpritePaths {
  const base = `/art/figures/${person}`;
  return {
    seated: `${base}-seated.png`,
    standing: `${base}-standing.png`,
    placement: `${base}-placement.webp`,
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
