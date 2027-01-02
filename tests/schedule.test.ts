import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { readCatalogue } from "../scripts/catalogue.ts";
import { spriteKey } from "../src/game/figureId.ts";
import { drawPuzzle } from "../src/game/draw.ts";
import { figures, type Figure } from "../src/game/figures.ts";
import { parsePuzzle } from "../src/game/parsePuzzle.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";

const { puzzles } = readCatalogue();

function nearestBirthGaps(cast: readonly Figure[]) {
  return cast.slice(1).map(({ yearOfBirth }, index) => {
    const placed = cast.slice(0, index + 1);
    const gaps = placed.map((other) => Math.abs(yearOfBirth - other.yearOfBirth));

    return Math.min(...gaps);
  });
}

test("all figures in the automatic draw have placement artwork", () => {
  for (const { id, sprites } of figures) {
    assert.equal(sprites.placement, `/art/figures/${spriteKey(id)}-placement.webp`);
    assert.ok(existsSync("public" + sprites.placement), id);
  }
});

test("Christmas opens with Jesus and orders the seven figures across BCE and CE", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-25");

  assert.equal(cast[0].id, "jesus-of-nazareth");
  assert.equal(cast[0].approximate, true);
  const ordered = cast.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);

  assert.deepEqual(
    ordered.map(({ id }) => id),
    [
      "aristotle-of-stagira",
      "herod-the-great",
      "cleopatra-vii",
      "claudius-of-rome",
      "jesus-of-nazareth",
      "caligula-of-rome",
      "pliny-the-elder",
    ]
  );
  assert.deepEqual(
    ordered.map(({ yearOfBirth }) => yearOfBirth),
    [-384, -73, -69, -10, -4, 12, 23]
  );
  assert.equal(ordered[0].yearOfDeath, -322);
});

test("the Boxing Day line-up preserves the order already in play", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-26");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "winston-churchill",
      "ada-lovelace",
      "henry-ford",
      "adolf-hitler",
      "nikola-tesla",
      "albert-einstein",
      "louis-pasteur",
    ]
  );
});

test("27 December starts with Joan of Arc and keeps all seven births within 150 years", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-27");

  assert.equal(cast[0].id, "joan-of-arc");
  assert.equal(cast[0].approximate, true);
  const years = cast.map(({ yearOfBirth }) => yearOfBirth);

  assert.ok(Math.max(...years) - Math.min(...years) <= 150);
  assert.notDeepEqual(
    years,
    years.toSorted((a, b) => a - b)
  );
});

test("28 December saves the only close pair for Chaplin at the end", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-28");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "muhammad-ali",
      "pablo-picasso",
      "frida-kahlo",
      "agatha-christie",
      "amelia-earhart",
      "marie-curie",
      "charlie-chaplin",
    ]
  );

  assert.deepEqual(nearestBirthGaps(cast), [61, 26, 9, 7, 14, 1]);
});

test("scheduled and automatic clues leave calendar dates and years off the throne", () => {
  const people = [...figures, ...puzzles.flatMap((puzzle) => puzzle.lineup)];

  // Allow quantities, ages and named events such as the First World War.
  const year = /\b(?:\d{4}s?|\d+\s*(?:BCE?|CE|AD)|AD\s*\d+|(?:in|since|from|until) \d{3})\b/i;
  const numericDate = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/;
  const month =
    "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
  const day = "\\d{1,2}(?:st|nd|rd|th)?";
  const namedDate = new RegExp(
    "\\b(?:" + month + "\\.? " + day + "|" + day + " (?:of )?" + month + ")\\b",
    "i"
  );

  for (const { name, facts } of people) {
    for (const fact of facts) {
      for (const pattern of [year, numericDate, namedDate]) {
        assert.doesNotMatch(fact, pattern, name + " — " + fact);
      }
    }
  }
});

test("29 December opens with Queen’s singer and the Queen in the modern round", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-29");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "freddie-mercury",
      "elizabeth-ii-of-the-united-kingdom",
      "serena-williams",
      "steve-jobs",
      "nelson-mandela",
      "neil-armstrong",
      "pele-footballer",
    ]
  );
  assert.ok(cast.every(({ yearOfBirth }) => yearOfBirth >= 1900 && yearOfBirth < 2020));
});

test("30 December opens with Marley and Joséphine and keeps Caribbean births within 200 years", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-30");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "bob-marley",
      "josephine-de-beauharnais",
      "fidel-castro",
      "camille-pissarro",
      "alexander-hamilton",
      "mary-seacole",
      "marcus-garvey",
    ]
  );
  assert.equal(cast[4].approximate, true);
  const years = cast.map(({ yearOfBirth }) => yearOfBirth);

  assert.ok(Math.max(...years) - Math.min(...years) <= 200);
});

test("New Year’s Eve opens with Elvis and keeps all seven US births within 1875–1990", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-31");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "elvis-presley",
      "martin-luther-king-jr",
      "franklin-d-roosevelt",
      "ernest-hemingway",
      "walt-disney",
      "rosa-parks",
      "marilyn-monroe",
    ]
  );
  assert.ok(cast.every(({ yearOfBirth }) => yearOfBirth >= 1875 && yearOfBirth <= 1990));
  assert.ok(cast.every(({ sprites }) => sprites.placement));
});

test("1 January features seven South Americans born between 1800 and 1980", async () => {
  const { lineup: cast } = await dailyPuzzle("2027-01-01");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "ronaldo-nazario",
      "augusto-pinochet",
      "che-guevara",
      "pablo-escobar",
      "diego-maradona",
      "hugo-chavez",
      "eva-peron",
    ]
  );
  assert.ok(cast.every(({ yearOfBirth }) => yearOfBirth >= 1800 && yearOfBirth <= 1980));
});

test("2 January keeps Nostradamus sixth and saves the two-year gap for Catherine", async () => {
  const { lineup: cast } = await dailyPuzzle("2027-01-02");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "michelangelo-buonarroti",
      "johannes-gutenberg",
      "elizabeth-i-of-england",
      "galileo-galilei",
      "martin-luther",
      "michel-de-nostredame",
      "catherine-of-aragon",
    ]
  );

  assert.deepEqual(nearestBirthGaps(cast), [75, 58, 31, 8, 20, 2]);
  assert.ok(cast.every(({ sprites }) => sprites.placement));
});

test("3 January features Asian history and closes with a three-year gap", async () => {
  const { lineup: cast } = await dailyPuzzle("2027-01-03");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "mao-zedong",
      "malala-yousafzai",
      "lee-kuan-yew",
      "jackie-chan",
      "indira-gandhi",
      "hirohito-of-japan",
      "ho-chi-minh",
    ]
  );

  assert.ok(cast.every(({ yearOfBirth }) => yearOfBirth >= 1800 && yearOfBirth <= 2000));
  assert.deepEqual(nearestBirthGaps(cast), [104, 30, 31, 6, 8, 3]);
});

test("4 January features seven women and narrows to a one-year gap", async () => {
  const { lineup: cast } = await dailyPuzzle("2027-01-04");

  assert.deepEqual(
    cast.map(({ id }) => id),
    [
      "diana-princess-of-wales",
      "greta-thunberg",
      "angela-merkel",
      "simone-biles",
      "jk-rowling",
      "whitney-houston",
      "michelle-obama",
    ]
  );

  assert.ok(cast.every(({ yearOfBirth }) => yearOfBirth >= 1950 && yearOfBirth <= 2025));
  assert.deepEqual(nearestBirthGaps(cast), [42, 7, 6, 4, 2, 1]);
});

test("scheduled days use the whole JSON file in its original order, with real sprites", async () => {
  for (const { date } of puzzles) {
    const puzzle = await dailyPuzzle(date);

    assert.deepEqual(puzzle, JSON.parse(readFileSync(`src/data/puzzles/${date}.json`, "utf8")));

    for (const person of puzzle.lineup) {
      const placement = person.sprites.standing.replace("-standing.png", "-placement.webp");

      if (existsSync("public" + placement)) {
        assert.equal(person.sprites.placement, placement);
      }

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
  const { date, lineup: cast } = drawPuzzle("2026-12-26");
  const [first, ...others] = cast;

  function load(person: unknown) {
    return parsePuzzle({ date, lineup: [person, ...others] }, date);
  }

  assert.throws(() => load({ ...first, name: "" }), /name/);
  assert.throws(() => load({ ...first, yearOfBirth: "unknown" }), /birth year/);
  assert.throws(() => load({ ...first, yearOfDeath: first.yearOfBirth - 1 }), /death year/);
  assert.throws(() => load({ ...first, yearOfDeath: 0 }), /death year/);
  assert.throws(() => load({ ...first, yearOfDeath: "unknown" }), /death year/);
  assert.throws(
    () => load({ ...first, yearOfDeath: undefined, deathQualifier: "presumed" }),
    /death qualifier/
  );
  assert.throws(() => load({ ...first, deathQualifier: "unknown" }), /death qualifier/);
  assert.throws(() => load({ ...first, facts: first.facts.slice(1) }), /three facts/);
  assert.throws(() => load({ ...first, sprites: { seated: first.sprites.seated } }), /standing sprite/);
  assert.throws(
    () => load({ ...first, sprites: { ...first.sprites, placement: "/bad.webp" } }),
    /placement sprite/
  );
  assert.throws(() => load(others[0]), /distinct figures/);
  assert.throws(() => parsePuzzle({ date, lineup: others }, date), /7 figures/);
  assert.throws(() => parsePuzzle({ date, lineup: cast }, "2027-01-01"), /2027-01-01/);
});
