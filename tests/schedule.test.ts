import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { drawPuzzle } from "../src/game/draw.ts";
import { figures } from "../src/game/figures.ts";
import { parsePuzzle } from "../src/game/parsePuzzle.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";

test("all figures in the automatic draw have placement artwork", () => {
  for (const { id, sprites } of figures) {
    assert.equal(sprites.placement, `/art/figures/${id}-placement.webp`);
    assert.ok(existsSync("public" + sprites.placement), id);
  }
});

test("Christmas opens with Jesus and orders the seven figures across BCE and CE", async () => {
  const { lineup } = await dailyPuzzle("2026-12-25");
  assert.equal(lineup[0].id, "jesus");
  assert.equal(lineup[0].approximate, true);
  const ordered = lineup.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);
  assert.deepEqual(ordered.map(({ id }) => id), [
    "aristotle", "herod", "cleopatra", "claudius", "jesus", "caligula", "pliny",
  ]);
  assert.deepEqual(ordered.map(({ yearOfBirth }) => yearOfBirth), [-384, -73, -69, -10, -4, 12, 23]);
  assert.equal(ordered[0].yearOfDeath, -322);
});

test("the Boxing Day lineup preserves the order already in play", async () => {
  const { lineup } = await dailyPuzzle("2026-12-26");
  assert.deepEqual(lineup.map(({ id }) => id), [
    "churchill", "lovelace", "ford", "hitler", "tesla", "einstein", "pasteur",
  ]);
});

test("27 December starts with Joan of Arc and keeps all seven births within 150 years", async () => {
  const { lineup } = await dailyPuzzle("2026-12-27");
  assert.equal(lineup[0].id, "joan");
  assert.equal(lineup[0].approximate, true);
  const years = lineup.map(({ yearOfBirth }) => yearOfBirth);
  assert.ok(Math.max(...years) - Math.min(...years) <= 150);
  assert.notDeepEqual(years, years.toSorted((a, b) => a - b));
});

test("28 December saves the only close pair for Chaplin at the end", async () => {
  const { lineup } = await dailyPuzzle("2026-12-28");
  assert.deepEqual(lineup.map(({ id }) => id), [
    "ali", "picasso", "kahlo", "christie", "earhart", "curie", "chaplin",
  ]);
  const distances = lineup.slice(1).map(({ yearOfBirth }, index) =>
    Math.min(...lineup.slice(0, index + 1).map((other) => Math.abs(yearOfBirth - other.yearOfBirth))),
  );
  assert.deepEqual(distances, [61, 26, 9, 7, 14, 1]);
});

test("scheduled and automatic clues leave calendar dates and years off the throne", async () => {
  const people = [...figures];
  for (const file of readdirSync("src/data/puzzles")) {
    if (file.endsWith(".json")) people.push(...(await dailyPuzzle(file.slice(0, -5))).lineup);
  }
  // Allow quantities, ages and named events such as the First World War.
  const year = /\b(?:\d{4}s?|\d+\s*(?:BCE?|CE|AD)|AD\s*\d+|(?:in|since|from|until) \d{3})\b/i;
  const numericDate = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/;
  const month = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
  const day = "\\d{1,2}(?:st|nd|rd|th)?";
  const namedDate = new RegExp("\\b(?:" + month + "\\.? " + day + "|" + day + " (?:of )?" + month + ")\\b", "i");
  for (const { name, facts } of people) {
    for (const fact of facts) {
      for (const pattern of [year, numericDate, namedDate]) assert.doesNotMatch(fact, pattern, name + " — " + fact);
    }
  }
});

test("29 December opens with Queen’s singer and the Queen in the modern round", async () => {
  const { lineup } = await dailyPuzzle("2026-12-29");
  assert.deepEqual(lineup.map(({ id }) => id), [
    "mercury", "elizabeth-ii", "williams", "jobs", "mandela", "armstrong", "pele",
  ]);
  assert.ok(lineup.every(({ yearOfBirth }) => yearOfBirth >= 1900 && yearOfBirth < 2020));
});

test("30 December opens with Marley and Joséphine and keeps Caribbean births within 200 years", async () => {
  const { lineup } = await dailyPuzzle("2026-12-30");
  assert.deepEqual(lineup.map(({ id }) => id), [
    "marley", "josephine", "castro", "pissarro", "hamilton", "seacole", "garvey",
  ]);
  assert.equal(lineup[4].approximate, true);
  const years = lineup.map(({ yearOfBirth }) => yearOfBirth);
  assert.ok(Math.max(...years) - Math.min(...years) <= 200);
});

test("scheduled days use the whole JSON file in its original order, with real sprites", async () => {
  const catalogue = new Map(figures.map((person) => [person.id, person]));
  for (const file of readdirSync("src/data/puzzles")) {
    if (!file.endsWith(".json")) continue;
    const date = file.slice(0, -5);
    const puzzle = await dailyPuzzle(date);
    assert.deepEqual(puzzle, JSON.parse(readFileSync(`src/data/puzzles/${file}`, "utf8")));
    for (const person of puzzle.lineup) {
      const previous = catalogue.get(person.id);
      if (previous) {
        assert.equal(person.yearOfDeath, previous.yearOfDeath, person.name);
        assert.equal(person.deathQualifier, previous.deathQualifier, person.name);
      }
      catalogue.set(person.id, person);
      const placement = person.sprites.standing.replace("-standing.png", "-placement.webp");
      if (existsSync("public" + placement)) assert.equal(person.sprites.placement, placement);
      for (const path of Object.values(person.sprites)) {
        assert.ok(existsSync("public" + path), `${date} is missing ${path}`);
      }
    }
  }
});

test("an automatic round has the same JSON format as a scheduled round", async () => {
  const date = "2028-02-29";
  const puzzle = drawPuzzle(date);
  assert.deepEqual(parsePuzzle(puzzle, date), puzzle);
  await assert.rejects(dailyPuzzle("2027-02-29"), /calendar date/);
  await assert.rejects(dailyPuzzle("../puzzle"), /calendar date/);
});

test("incomplete daily records identify the problem before play", () => {
  const { date, lineup } = drawPuzzle("2026-12-26");
  const [first, ...others] = lineup;
  function load(person: unknown) {
    return parsePuzzle({ date, lineup: [person, ...others] }, date);
  }

  assert.throws(() => load({ ...first, name: "" }), /name/);
  assert.throws(() => load({ ...first, yearOfBirth: "unknown" }), /birth year/);
  assert.throws(() => load({ ...first, yearOfDeath: first.yearOfBirth - 1 }), /death year/);
  assert.throws(() => load({ ...first, yearOfDeath: 0 }), /death year/);
  assert.throws(() => load({ ...first, yearOfDeath: "unknown" }), /death year/);
  assert.throws(() => load({ ...first, yearOfDeath: undefined, deathQualifier: "presumed" }), /death qualifier/);
  assert.throws(() => load({ ...first, deathQualifier: "unknown" }), /death qualifier/);
  assert.throws(() => load({ ...first, facts: first.facts.slice(1) }), /three facts/);
  assert.throws(() => load({ ...first, sprites: { seated: first.sprites.seated } }), /standing sprite/);
  assert.throws(() => load({ ...first, sprites: { ...first.sprites, placement: "/bad.webp" } }), /placement sprite/);
  assert.throws(() => load(others[0]), /distinct figures/);
  assert.throws(() => parsePuzzle({ date, lineup: others }, date), /7 figures/);
  assert.throws(() => parsePuzzle({ date, lineup }, "2027-01-01"), /2027-01-01/);
});
