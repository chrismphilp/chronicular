import assert from "node:assert/strict";
import test from "node:test";
import { collect, readCollection } from "../src/collection/library.ts";
import { StorageKey } from "../src/storageKey.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";

test("each portrait appears once, retaining a gold star across later misses and midnight", async (t) => {
  const stored = new Map<string, string>([[StorageKey.Collection, "malformed"]]);
  const storage = {
    setItem(key: string, value: string) {
      stored.set(key, value);
    },
    getItem(key: string) {
      return stored.get(key) ?? null;
    },
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
  t.after(() => {
    if (original) {
      Object.defineProperty(globalThis, "localStorage", original);
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  });

  const first = await dailyPuzzle("2026-12-28");
  const second = { date: "2026-12-29", lineup: first.lineup.toReversed() };

  assert.deepEqual(readCollection(first.date).portraits, []);
  const turns = first.lineup.map(() => ({ guesses: 1, timedOut: false }));

  turns[1].guesses++;
  collect({ date: first.date, guesses: 8, timeouts: 0, turns }, first);
  assert.deepEqual(JSON.parse(stored.get(StorageKey.Collection)!), {
    days: {
      [first.date]: {
        ids: first.lineup.map(({ id }) => id),
        stars: turns.map(({ guesses }) => guesses === 1),
      },
    },
  });
  const before = readCollection(first.date).portraits;

  assert.deepEqual(
    before.map(({ name }) => name),
    [
      "Agatha Christie",
      "Amelia Earhart",
      "Charlie Chaplin",
      "Frida Kahlo",
      "Marie Curie",
      "Muhammad Ali",
      "Pablo Picasso",
    ]
  );
  assert.equal(before.filter(({ starred }) => starred).length, 6);
  assert.equal(before[6].starred, false);
  collect({ date: second.date, guesses: 8, timeouts: 0, turns }, second);
  assert.deepEqual(readCollection(first.date).portraits, before);
  const after = readCollection(second.date).portraits;

  assert.equal(after.length, 7);
  assert.ok(after.every(({ starred }) => starred));
  stored.clear();
  collect({ date: first.date, guesses: 7, timeouts: 0, turns: [] }, first);
  assert.deepEqual(
    readCollection(first.date).portraits.map((p) => p.id),
    after.map((p) => p.id)
  );
  assert.ok(readCollection(first.date).portraits.every(({ starred }) => starred));
});
