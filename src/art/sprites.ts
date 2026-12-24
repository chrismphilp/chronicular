import type { Figure, Person } from "@/game/figures";

export enum Pose {
  Standing = "standing",
  Seated = "seated",
}

export function spritePath(person: Person, pose: Pose) {
  return `/art/figures/${person}-${pose}.png`;
}

export function preloadSprites(lineup: Figure[]) {
  for (const { id } of lineup) {
    for (const pose of Object.values(Pose)) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = spritePath(id, pose);
    }
  }
}
