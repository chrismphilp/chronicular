import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import "../docs/sprites/catalogue.js";
import calendar from "../src/data/collection.json" with { type: "json" };
import { figures } from "../src/game/figures.ts";
import { portraitLabel } from "../src/game/portraits.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";

test("the sprite library links every pose and animation, including retired figures", () => {
  const linked: string[] = [];
  for (const { id, animated } of globalThis.chronicularSprites) {
    linked.push(`${id}-standing.png`, `${id}-seated.png`);
    if (animated) linked.push(`${id}-placement.webp`);
  }

  const files = readdirSync("public/art/figures").filter((name) => /\.(png|webp)$/.test(name));
  assert.deepEqual(linked.sort(), files.sort(), "Run npm run sprites after adding or changing sprite files");
});

test("the collection only counts people in the draw or a scheduled puzzle", async () => {
  const playable = new Set(figures.map(({ id }) => id));
  const expected: Record<string, unknown> = {};
  for (const file of readdirSync("src/data/puzzles")) {
    if (!file.endsWith(".json")) continue;
    const puzzle = await dailyPuzzle(file.slice(0, -5));
    expected[puzzle.date] = puzzle.lineup.map(portraitLabel);
    for (const person of puzzle.lineup) playable.add(person.id);
  }
  const available = globalThis.chronicularSprites.filter((person) => !person.retired).map(({ id }) => id);
  assert.deepEqual(available.sort(), [...playable].sort(), "Run npm run sprites after editing the lineup");
  assert.deepEqual(calendar, { size: playable.size, days: expected }, "Run npm run sprites to refresh the collection name index");
});
