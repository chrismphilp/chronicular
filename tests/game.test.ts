import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { birthYear, closeBirths, lifespanLabel } from "../src/game/dates.ts";
import { figures } from "../src/game/figures.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";
import { Rules, type Puzzle } from "../src/game/puzzle.ts";
import { gameReducer } from "../src/game/reducer.ts";
import {
  Action,
  initialState,
  missedGapsFor,
  score,
  Screen,
  type GameAction,
  type GameState,
} from "../src/game/state.ts";
import { Pose } from "../src/art/sprites.ts";

const daily = await dailyPuzzle("2026-12-24");

function reduce(game: GameState, action: GameAction, at = 0) {
  return gameReducer(game, { ...action, at });
}

function start(puzzle: Puzzle = daily) {
  return reduce(initialState(puzzle), { type: Action.Play });
}

function place(state: GameState, gap: number) {
  return reduce(state, { type: Action.Place, gap });
}

test("each person has two sprites, three short clues and a unique birth year", () => {
  assert.equal(new Set(figures.map((f) => f.yearOfBirth)).size, figures.length);
  assert.equal(new Set(figures.map((f) => f.id)).size, figures.length);

  for (const person of figures) {
    assert.equal(new Set(person.facts).size, 3);

    for (const fact of person.facts) {
      assert.ok(fact.trim());
      assert.ok(!fact.includes(String(person.yearOfBirth)));
    }

    for (const pose of Object.values(Pose)) {
      const path = "public" + person.sprites[pose];

      assert.ok(existsSync(path), path);
    }
  }
});

test("one deterministic draw of seven distinct people per London day", async () => {
  assert.deepEqual(daily, await dailyPuzzle(daily.date));
  assert.notDeepEqual(daily.lineup, (await dailyPuzzle("2026-12-25")).lineup);
  assert.equal(daily.lineup.length, 7);
  assert.equal(new Set(daily.lineup).size, 7);
});

test("BCE and approximate dates display without negative signs", () => {
  assert.equal(birthYear(figures[0]), "356 BCE");
  assert.equal(birthYear(figures[2]), "c. 69 BCE");
});

test("the facts dialog shows a lifespan without changing the timeline label", () => {
  const leonardo = figures.find(({ id }) => id === "leonardo-da-vinci");

  assert.ok(leonardo);
  assert.equal(lifespanLabel(leonardo), "Lived: 1452 - 1519");
  assert.equal(birthYear(leonardo), "1452");
});

test("lifespans handle different eras and uncertainties independently", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-25");
  const [jesus, pliny, , cleopatra, claudius] = cast;

  assert.equal(lifespanLabel(jesus), "Lived: c. 4 BCE - c. 30 CE");
  assert.equal(lifespanLabel(pliny), "Lived: c. 23 - 79 CE");
  assert.equal(lifespanLabel(cleopatra), "Lived: c. 69 BCE - 30 BCE");
  assert.equal(lifespanLabel(claudius), "Lived: 10 BCE - 54 CE");
  const earhart = (await dailyPuzzle("2026-12-28")).lineup.find(({ id }) => id === "amelia-earhart");

  assert.ok(earhart);
  assert.equal(lifespanLabel(earhart), "Lived: 1897 - 1937 (presumed)");
});

test("people without a known death year keep only their birth line", async () => {
  const [mercury, , williams] = (await dailyPuzzle("2026-12-29")).lineup;

  assert.equal(lifespanLabel(mercury), "Lived: 1946 - 1991");
  assert.equal(lifespanLabel(williams), "Born 1981");
  assert.equal(lifespanLabel({ ...mercury, yearOfDeath: undefined }), "Born 1946");
});

test("close placements compare the new neighbour and account for estimates and the BCE boundary", async () => {
  const { lineup: cast } = await dailyPuzzle("2026-12-27");
  const ordered = cast.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);

  assert.equal(
    closeBirths(ordered, cast[6]),
    "Christopher Columbus was born one year before Leonardo da Vinci."
  );
  assert.equal(closeBirths(ordered, cast[5]), "Henry VIII was born 3 years before Suleiman I.");
  assert.equal(closeBirths(ordered, cast[0]), undefined);
  const pair = [
    { ...figures[0], name: "A", yearOfBirth: -2, approximate: true },
    { ...figures[1], name: "B", yearOfBirth: 2 },
  ];

  assert.equal(closeBirths(pair), "A was born about 3 years before B.");
});

test("only a fresh manual placement lights up, and an old timer cannot clear the next one", () => {
  const game = start({ date: daily.date, lineup: figures.slice(0, 3) });
  const first = place(game, 0);
  const second = place(first, 1);

  assert.equal(first.highlight, figures[0]);
  assert.equal(second.highlight, figures[1]);
  assert.equal(reduce(second, { type: Action.ClearPlacement, id: figures[0].id }), second);
  const cleared = reduce(second, { type: Action.ClearPlacement, id: figures[1].id });

  assert.equal(cleared.highlight, undefined);
  assert.equal(cleared.clock, second.clock);
  assert.equal(reduce(second, { type: Action.Expire }, 30_000).highlight, undefined);
});

test("inserts at both ends and in the middle, retaining sorted order", () => {
  const [alexander, caesar, cleopatra, khan, joan, leonardo, henry] = figures;
  let game = start({
    date: daily.date,
    lineup: [cleopatra, henry, alexander, khan, joan, leonardo, caesar],
  });

  for (const gap of [0, 1, 0, 2, 3, 4, 1]) {
    game = place(game, gap);
  }

  assert.deepEqual(game.timeline, figures.slice(0, 7));
  assert.equal(game.guesses, 7);
  assert.equal(score(game), Rules.MaxScore);
  assert.equal(game.screen, Screen.Complete);
  assert.equal(place(game, 0), game);
  const home = reduce(game, { type: Action.Home });

  assert.deepEqual(reduce(home, { type: Action.Play }), { ...game, highlight: undefined });
});

test("misses on either side count without revealing the right direction", () => {
  const game = start({ date: daily.date, lineup: [figures[1], figures[0], figures[2]] });
  const first = place(game, 0);
  const wrong = place(first, 1);

  assert.deepEqual(wrong.miss, { gap: 1 });
  assert.equal(wrong.timeline, first.timeline);
  assert.equal(score(wrong), 95);
  const retry = place(wrong, 0);

  assert.equal(retry.miss, undefined);
  const secondMiss = place(retry, 1);

  assert.deepEqual(secondMiss.miss, { gap: 1 });
  const result = place(secondMiss, 2);

  assert.equal(result.guesses, 5);
  assert.equal(score(result), 90);
  assert.equal(result.screen, Screen.Complete);
});

test("an older game without a missed-gap list can resume and retain its last mistake", () => {
  const playing = start({ date: daily.date, lineup: figures.slice(0, 4) });
  const second = { ...place(playing, 0), missedGaps: undefined };

  assert.deepEqual(missedGapsFor(second), []);

  const third = place(second, 1);
  const retry = { ...place(third, 0), missedGaps: undefined };

  assert.deepEqual(missedGapsFor(retry), [0]);
  assert.equal(place(retry, 0), retry);
  const anotherMiss = place(retry, 1);

  assert.deepEqual(missedGapsFor(anotherMiss), [0, 1]);
  const next = place(anotherMiss, 2);

  assert.deepEqual(missedGapsFor(next), []);
  assert.equal(score(next), 90);
});

test("all tried gaps stay blocked for the current figure, even after going home", () => {
  const [a, b, c, d, e, f] = figures;
  let game = start({ date: daily.date, lineup: [a, b, d, e, c, f] });

  for (const gap of [0, 1, 2, 3]) {
    game = place(game, gap);
  }

  const deadline = game.clock.deadline;

  game = place(game, 1);
  assert.deepEqual(game.missedGaps, [1]);
  game = reduce(reduce(game, { type: Action.Home }), { type: Action.Play });
  assert.equal(place(game, 1), game);
  game = place(game, 0);
  assert.deepEqual(game.missedGaps, [1, 0]);
  game = place(game, 3);
  assert.deepEqual(game.missedGaps, [1, 0, 3]);
  assert.equal(place(game, 3), game);
  game = place(game, 4);
  assert.deepEqual(game.missedGaps, [1, 0, 3, 4]);
  game = reduce(reduce(game, { type: Action.Home }), { type: Action.Play });

  for (const gap of [1, 0, 3, 4]) {
    assert.equal(place(game, gap), game);
  }

  assert.equal(game.clock.deadline, deadline);
  game = place(game, 2);
  assert.equal(game.miss, undefined);
  assert.deepEqual(game.missedGaps, []);
  assert.equal(game.turns.at(-1)?.guesses, 5);
  assert.equal(score(game), 80);
});

test("invalid gaps do not count and even 21 distinct mistakes cannot make the score negative", () => {
  let game = start({ date: daily.date, lineup: figures.slice(0, 7) });

  assert.equal(place(game, 1), game);
  assert.equal(place(game, -1), game);

  for (let position = 0; position < 7; position++) {
    for (let gap = 0; gap <= position; gap++) {
      game = place(game, gap);
    }
  }

  assert.equal(game.guesses, 28);
  assert.equal(score(game), 0);
  assert.equal(game.screen, Screen.Complete);
});

test("home preserves an active game until London midnight resets every screen", async () => {
  const puzzle = await dailyPuzzle("2026-12-25");
  const nextDay: { type: Action.NewDay; puzzle: Puzzle } = { type: Action.NewDay, puzzle };
  const playing = place(start(), 0);
  const home = reduce(playing, { type: Action.Home });

  assert.deepEqual(reduce(home, { type: Action.Play }), { ...playing, highlight: undefined });
  const complete = reduce(playing, {
    type: Action.Restore,
    result: { date: daily.date, guesses: 8, timeouts: 1 },
  });

  assert.equal(score(complete), 85);
  assert.equal(complete.screen, Screen.Complete);
  assert.equal(complete.clock.deadline, undefined);
  assert.deepEqual(
    complete.timeline,
    daily.lineup.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth)
  );

  for (const current of [initialState(daily), home, playing, complete]) {
    assert.deepEqual(reduce(current, nextDay), initialState(puzzle));
  }
});

test("stale completions and duplicate puzzle responses cannot undo a new round", async () => {
  const game = start();

  assert.equal(reduce(game, { type: Action.NewDay, puzzle: daily }), game);
  assert.equal(reduce(game, { type: Action.NewDay, puzzle: await dailyPuzzle("2026-12-23") }), game);
  const result = { date: "2026-12-23", guesses: 7, timeouts: 0 };

  assert.equal(reduce(game, { type: Action.Restore, result }), game);
});
