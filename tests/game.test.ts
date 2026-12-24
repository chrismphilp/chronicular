import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { birthYear, figures, Person } from "../src/game/figures.ts";
import { dailyPuzzle, Rules, type Puzzle } from "../src/game/puzzle.ts";
import {
  Action,
  gameReducer,
  Hint,
  initialState,
  score,
  Screen,
  type GameState,
} from "../src/game/state.ts";
import { Pose, spritePath } from "../src/art/sprites.ts";

const daily = dailyPuzzle("2026-12-24");

function start(puzzle: Puzzle = daily) {
  return gameReducer(initialState(puzzle), { type: Action.Play });
}

function place(state: GameState, gap: number) {
  return gameReducer(state, { type: Action.Place, gap });
}

test("each person has two sprites and a unique birth year", () => {
  assert.equal(new Set(figures.map((f) => f.year)).size, figures.length);
  assert.deepEqual(new Set(figures.map((f) => f.id)), new Set(Object.values(Person)));
  for (const person of figures) {
    for (const pose of Object.values(Pose)) {
      const path = "public" + spritePath(person.id, pose);
      assert.ok(existsSync(path), path);
    }
  }
});

test("one deterministic draw of seven distinct people per UTC day", () => {
  assert.deepEqual(daily, dailyPuzzle(daily.date));
  assert.notDeepEqual(daily.lineup, dailyPuzzle("2026-12-25").lineup);
  assert.equal(daily.lineup.length, 7);
  assert.equal(new Set(daily.lineup).size, 7);
});

test("BCE and approximate dates display without negative signs", () => {
  assert.equal(birthYear(figures[0]), "356 BCE");
  assert.equal(birthYear(figures[2]), "c. 69 BCE");
});

test("inserts at both ends and in the middle, retaining sorted order", () => {
  const [alexander, caesar, cleopatra, khan, joan, leonardo, henry] = figures;
  let game = start({
    date: daily.date,
    lineup: [cleopatra, henry, alexander, khan, joan, leonardo, caesar],
  });
  for (const gap of [0, 1, 0, 2, 3, 4, 1]) game = place(game, gap);
  assert.deepEqual(game.timeline, figures.slice(0, 7));
  assert.equal(game.guesses, 7);
  assert.equal(score(game), Rules.MaxScore);
  assert.equal(game.screen, Screen.Complete);
  assert.equal(place(game, 0), game);
  assert.deepEqual(gameReducer(game, { type: Action.Replay }), start(game.puzzle));
  assert.deepEqual(gameReducer(game, { type: Action.Home }), initialState(game.puzzle));
});

test("misses give directional hints, count guesses and keep the same person", () => {
  const game = start({ date: daily.date, lineup: [figures[1], figures[0], figures[2]] });
  const first = place(game, 0);
  const wrong = place(first, 1);
  assert.equal(wrong.miss?.hint, Hint.Earlier);
  assert.equal(wrong.timeline, first.timeline);
  assert.equal(score(wrong), 95);
  const retry = place(wrong, 0);
  assert.equal(retry.miss, undefined);
  const secondMiss = place(retry, 1);
  assert.equal(secondMiss.miss?.hint, Hint.Later);
  const result = place(secondMiss, 2);
  assert.equal(result.guesses, 5);
  assert.equal(score(result), 90);
  assert.equal(result.screen, Screen.Complete);
});

test("invalid gaps do not count and the score never goes negative", () => {
  let game = start({ date: daily.date, lineup: figures.slice(0, 2) });
  assert.equal(place(game, 1), game);
  assert.equal(place(game, -1), game);
  game = place(game, 0);
  for (let i = 0; i < 22; i++) game = place(game, 0);
  assert.equal(score(game), 0);
  assert.equal(place(game, 1).screen, Screen.Complete);
});

test("home and midnight preserve active games but idle pages get the new day", () => {
  const puzzle = dailyPuzzle("2026-12-25");
  const nextDay: { type: Action.NewDay; puzzle: Puzzle } = { type: Action.NewDay, puzzle };
  const playing = place(start(), 0);
  const home = gameReducer(playing, { type: Action.Home });
  assert.equal(gameReducer(playing, nextDay), playing);
  assert.equal(gameReducer(home, nextDay), home);
  assert.deepEqual(gameReducer(home, { type: Action.Play }), playing);
  assert.equal(gameReducer(initialState(daily), nextDay).puzzle, puzzle);
});
