import { spriteKey } from "../game/figureId.ts";
import type { Figure } from "@/game/figures";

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

function spriteBase(id: string) {
  return `/art/figures/${spriteKey(id)}`;
}

export function standingPath(id: string) {
  return `${spriteBase(id)}-standing.png`;
}

export function spritePaths(id: string): SpritePaths {
  const base = spriteBase(id);

  return {
    seated: `${base}-seated.png`,
    standing: standingPath(id),
    placement: `${base}-placement.webp`,
  };
}

export function preloadSprites(cast: readonly Figure[]) {
  for (const { sprites } of cast) {
    for (const pose of Object.values(Pose)) {
      const image = new Image();

      image.fetchPriority = "low";
      image.src = sprites[pose];
    }
  }
}
