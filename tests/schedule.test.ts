import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { Pose } from "../src/art/sprites.ts";
import { drawPuzzle } from "../src/game/draw.ts";
import { parsePuzzle } from "../src/game/parsePuzzle.ts";
import { dailyPuzzle, puzzlePath } from "../src/game/schedule.ts";

test("Christmas opens with Jesus and orders the seven figures across BCE and CE", () => {
  const { lineup } = dailyPuzzle("2026-12-25");
  assert.equal(lineup[0].id, "jesus");
  assert.equal(lineup[0].approximate, true);
  const ordered = lineup.toSorted((a, b) => a.year - b.year);
  assert.deepEqual(ordered.map(({ id }) => id), [
    "aristotle", "herod", "cleopatra", "claudius", "jesus", "caligula", "pliny",
  ]);
  assert.deepEqual(ordered.map(({ year }) => year), [-384, -73, -69, -10, -4, 12, 23]);
});

test("Boxing Day opens with Muhammad Ali followed by six figures born from 1881 to 1897", () => {
  const [ali, ...others] = dailyPuzzle("2026-12-26").lineup;
  assert.equal(ali.id, "ali");
  assert.equal(ali.year, 1942);
  assert.ok(others.every(({ year }) => year >= 1881 && year <= 1897));
  const years = others.map(({ year }) => year);
  assert.notDeepEqual(years, years.toSorted((a, b) => a - b));
});

test("scheduled days use the whole JSON file in its original order, with real sprites", () => {
  for (const file of readdirSync("src/data/puzzles")) {
    if (!file.endsWith(".json")) continue;
    const date = file.slice(0, -5);
    const puzzle = dailyPuzzle(date);
    assert.deepEqual(puzzle, JSON.parse(readFileSync(puzzlePath(date), "utf8")));
    for (const person of puzzle.lineup) {
      for (const pose of Object.values(Pose)) {
        const path = person.sprites[pose];
        assert.ok(existsSync("public" + path), `${date} is missing ${path}`);
      }
    }
  }
});

test("an automatic round has the same JSON format as a scheduled round", () => {
  const date = "2028-02-29";
  const puzzle = drawPuzzle(date);
  assert.deepEqual(parsePuzzle(JSON.stringify(puzzle), date), puzzle);
  assert.throws(() => puzzlePath("2027-02-29"), /calendar date/);
  assert.throws(() => puzzlePath("../puzzle"), /calendar date/);
});

test("incomplete daily records identify the problem before play", () => {
  const { date, lineup } = drawPuzzle("2026-12-26");
  const [first, ...others] = lineup;
  function load(person: unknown) {
    return parsePuzzle(JSON.stringify({ date, lineup: [person, ...others] }), date);
  }

  assert.throws(() => load({ ...first, name: "" }), /name/);
  assert.throws(() => load({ ...first, year: "unknown" }), /birth year/);
  assert.throws(() => load({ ...first, facts: first.facts.slice(1) }), /three facts/);
  assert.throws(() => load({ ...first, sprites: { seated: first.sprites.seated } }), /standing sprite/);
  assert.throws(() => load(others[0]), /distinct figures/);
  assert.throws(() => parsePuzzle(JSON.stringify({ date, lineup: others }), date), /7 figures/);
  assert.throws(() => parsePuzzle(JSON.stringify({ date, lineup }), "2027-01-01"), /2027-01-01/);
});
