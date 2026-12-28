import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import "../docs/sprites/catalogue.js";
import { readCatalogue } from "../scripts/catalogue.ts";
import calendar from "../src/data/collection.json" with { type: "json" };
import { spriteKey, validFigureId } from "../src/game/figureId.ts";
import { portraitLabel } from "../src/collection/portraits.ts";

const { people, puzzles, archive } = readCatalogue();

test("the sprite library links every pose and animation, including retired figures", () => {
  const linked: string[] = [];

  for (const { id, sprite, name, yearOfBirth, animated, retired } of globalThis.chronicularSprites) {
    const person = people.get(id) ?? archive.get(id);

    assert.ok(validFigureId(id), id);
    assert.equal(sprite, spriteKey(id));
    assert.equal(name, person?.name);
    assert.equal(yearOfBirth, person?.yearOfBirth);
    assert.equal(Boolean(retired), !people.has(id));
    linked.push(`${sprite}-standing.png`, `${sprite}-seated.png`);

    if (animated) {
      linked.push(`${sprite}-placement.webp`);
    }
  }

  const files = readdirSync("public/art/figures").filter((name) => /\.(png|webp)$/.test(name));

  assert.deepEqual(linked.sort(), files.sort(), "Run npm run sprites after adding or changing sprite files");
});

test("the collection only counts people in the draw or a scheduled puzzle", () => {
  const catalogue = new Set([...people.keys(), ...archive.keys()]);
  const indexed = globalThis.chronicularSprites.map(({ id }) => id);
  const days = Object.fromEntries(puzzles.map(({ date, lineup: cast }) => [date, cast.map(portraitLabel)]));

  assert.deepEqual(indexed.sort(), [...catalogue].sort(), "Run npm run sprites after editing the line-up");
  assert.deepEqual(
    calendar,
    { size: people.size, days },
    "Run npm run sprites to refresh the collection name index"
  );
});
