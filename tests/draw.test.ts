import assert from "node:assert/strict";
import test from "node:test";
import { drawPuzzle } from "../src/game/draw.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";
import { figures } from "../src/game/figures.ts";
import { Rules, runNumber } from "../src/game/puzzle.ts";

test("daily runs count from the first puzzle, including automatic draws", () => {
  assert.equal(runNumber("2026-12-24"), 1);
  assert.equal(runNumber("2027-01-01"), 9);
  assert.equal(runNumber("2027-06-11"), 170);
});

test("the featured round presents the seven new figures in play order", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-24");
  const ordered = cast.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);

  assert.notDeepEqual(cast, ordered);
  assert.deepEqual(
    ordered.map(({ id, yearOfBirth }) => [id, yearOfBirth]),
    [
      ["florence-nightingale", 1820],
      ["louis-pasteur", 1822],
      ["nikola-tesla", 1856],
      ["henry-ford", 1863],
      ["mahatma-gandhi", 1869],
      ["winston-churchill", 1874],
      ["adolf-hitler", 1889],
    ]
  );
});

test("consecutive dates share no people across a full year, including the featured day", async () => {
  const seen = new Set<string>();
  let previous = new Set<string>();
  const day = new Date("2026-12-23");

  for (let i = 0; i < 366; i++) {
    const date = day.toISOString().slice(0, 10);
    const { lineup: cast } = await dailyPuzzle(date);
    const people = new Set(cast.map(({ id }) => id));

    assert.equal(people.size, Rules.Figures);

    for (const id of people) {
      assert.ok(!previous.has(id), `${id} repeated on ${date}`);
      seen.add(id);
    }

    previous = people;
    day.setUTCDate(day.getUTCDate() + 1);
  }

  for (const person of figures) {
    assert.ok(seen.has(person.id));
  }
});

test("every other automatic draw keeps the harder nineteenth-century theme", () => {
  for (const date of ["2026-12-26", "2026-12-28", "2027-01-01"]) {
    assert.ok(drawPuzzle(date).lineup.every(({ yearOfBirth }) => yearOfBirth >= 1800 && yearOfBirth < 1900));
  }
});

test("the daily draw reads only the selected rows of a large catalogue", () => {
  const reads: number[] = [];
  const rows = Array.from({ length: 100_000 }, (_, yearOfBirth) => ({ ...figures[0], yearOfBirth }));
  const catalogue = new Proxy(rows, {
    get(target, key) {
      if (typeof key === "string" && /^\d+$/.test(key)) {
        reads.push(Number(key));
      }

      return Reflect.get(target, key);
    },
  });

  const { lineup: cast } = drawPuzzle("2026-12-24", catalogue);

  assert.equal(new Set(reads).size, Rules.Figures);
  assert.deepEqual(
    reads,
    cast.map((person) => person.yearOfBirth)
  );
});

test("drawing the entire catalogue once never repeats or changes the source", () => {
  const pool = Object.freeze(figures.slice(0, Rules.Figures));
  const { lineup: cast } = drawPuzzle("2026-12-24", pool);

  assert.deepEqual(new Set(cast), new Set(pool));
  assert.throws(() => drawPuzzle("2026-12-24", pool.slice(1)), /Not enough figures/);
});
