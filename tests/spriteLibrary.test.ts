import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import "../docs/sprites/catalogue.js";

test("the sprite library links every pose and animation, including retired figures", () => {
  const linked: string[] = [];
  for (const { id, animated } of globalThis.chronicularSprites) {
    linked.push(`${id}-standing.png`, `${id}-seated.png`);
    if (animated) linked.push(`${id}-placement.webp`);
  }

  const files = readdirSync("public/art/figures").filter((name) => /\.(png|webp)$/.test(name));
  assert.deepEqual(linked.sort(), files.sort(), "Run npm run sprites after adding or changing sprite files");
});
