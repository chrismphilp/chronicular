import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

test("migrating a populated scoreboard preserves counts and timestamps each new row once", (t) => {
  const db = new DatabaseSync(":memory:");

  t.after(() => db.close());
  const day = "2026-12-26";
  const apply = (file: string) => db.exec(readFileSync(`worker/migrations/${file}.sql`, "utf8"));
  const record = (id: string, points: number) =>
    db
      .prepare(
        `
    INSERT INTO receipts (day, id, points) VALUES (?, ?, ?)
    ON CONFLICT (day, id) DO NOTHING
  `
      )
      .run(day, id, points);
  const totals = () =>
    db.prepare("SELECT points, players, created_at FROM daily_scores ORDER BY points").all();

  apply("0001_daily_scores");
  record("a", 90);
  record("b", 90);
  record("c", 95);
  apply("0002_score_timestamps");
  apply("0003_daily_first_guesses");
  assert.deepEqual(db.prepare("SELECT * FROM daily_first_guesses").all(), []);

  const initial = totals();

  assert.deepEqual(
    initial.map(({ points, players }) => [points, players]),
    [
      [90, 2],
      [95, 1],
    ]
  );

  for (const row of initial) {
    assert.ok(row.created_at);
  }

  record("b", 100);
  assert.deepEqual(totals(), initial);

  db.exec("UPDATE daily_scores SET created_at = '2001-01-01 00:00:00' WHERE points = 90");
  record("d", 90);
  record("e", 100);
  const after = totals();

  assert.equal(after[0].players, 3);
  assert.equal(after[0].created_at, "2001-01-01 00:00:00");
  assert.equal(after[2].players, 1);

  const submitted = db.prepare("SELECT created_at FROM receipts").all();

  assert.equal(submitted.length, 5);

  for (const { created_at } of [...submitted, after[2]]) {
    const timestamp = Date.parse(String(created_at) + "Z");

    assert.ok(Math.abs(Date.now() - timestamp) < 10_000);
  }
});
