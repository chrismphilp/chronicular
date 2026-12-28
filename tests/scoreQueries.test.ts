import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import test from "node:test";
import type { D1Database } from "@cloudflare/workers-types";
import { Rules } from "../src/game/puzzle.ts";
import { emptyCounts, emptyGapCounts } from "../src/scores/distribution.ts";
import { dailyScores } from "../worker/scores.ts";

type Query = { sql: string; values: SQLInputValue[] };

test("one indexed batch returns all score and first-guess counts in one row", async (t) => {
  const db = new DatabaseSync(":memory:");

  t.after(() => db.close());

  for (const file of readdirSync("worker/migrations")
    .filter((name) => name.endsWith(".sql"))
    .sort()) {
    db.exec(readFileSync(`worker/migrations/${file}`, "utf8"));
  }

  // Run the Worker's actual statements. Check the plan and data volume instead
  // of timing the developer's machine or contacting a live database.
  const plans: string[] = [];
  let batches = 0;
  const binding = {
    prepare(sql: string) {
      return { bind: (...values: SQLInputValue[]) => ({ sql, values }) };
    },
    async batch(queries: Query[]) {
      batches++;
      assert.ok(queries.length <= 3);
      const rows = queries.map(({ sql, values }) => {
        const plan = db.prepare("EXPLAIN QUERY PLAN " + sql).all(...values);

        plans.push(...plan.map(({ detail }) => String(detail)));

        return { results: db.prepare(sql).all(...values) };
      });

      assert.equal(rows.flatMap(({ results }) => results).length, 1);

      return rows;
    },
  } as unknown as D1Database;

  const date = "2026-12-28";

  assert.deepEqual(await dailyScores(binding, date), { date, counts: emptyCounts() });
  assert.ok(!plans.some((step) => step.includes("daily_first_guesses")));
  plans.length = 0;
  batches = 0;

  // Populate every bucket on two dates, using distinct counts to catch
  // swapped positions and accidental inclusion of older results.
  const counts = emptyCounts().map((_, i) => 47_000 + i);
  const gapCounts = emptyGapCounts().map((row) =>
    row.map((_, gap) => Math.floor(1_000_000 / row.length) + gap)
  );
  const score = db.prepare("INSERT INTO daily_scores (day, points, players) VALUES (?, ?, ?)");
  const guess = db.prepare("INSERT INTO daily_first_guesses (day, turn, gap, players) VALUES (?, ?, ?, ?)");

  for (const day of ["2026-12-27", date]) {
    counts.forEach((players, i) => score.run(day, i * Rules.MissCost, players));
    gapCounts.forEach((row, i) => {
      row.forEach((players, gap) => guess.run(day, i + 1, gap, players));
    });
  }

  const result = {
    date,
    guesses: 7,
    timeouts: 0,
    submissionId: crypto.randomUUID(),
    firstGuesses: [0, 2, 1, 4, 5, 3],
  };

  counts[counts.length - 1]++;
  result.firstGuesses.forEach((gap, i) => gapCounts[i][gap]++);
  const totals = await dailyScores(binding, date, result);

  assert.equal(batches, 1);
  assert.deepEqual(totals, { date, counts, gapCounts });
  assert.ok(JSON.stringify(totals).length < 512);

  for (const table of ["receipts", "daily_scores", "daily_first_guesses"]) {
    assert.ok(
      plans.some((step) => step.startsWith(`SEARCH ${table} `)),
      plans.join("\n")
    );
    assert.ok(!plans.some((step) => step.startsWith(`SCAN ${table}`)), plans.join("\n"));
  }

  const changes = () => db.prepare("SELECT total_changes() AS n").get()?.n;
  const before = changes();

  assert.deepEqual(await dailyScores(binding, date, result), totals);
  assert.equal(changes(), before);
});
