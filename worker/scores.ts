import type { D1Database } from "@cloudflare/workers-types";
import { Rules } from "../src/game/puzzle.ts";
import { pointsFor, type Submission } from "../src/game/score.ts";
import { emptyCounts, emptyGapCounts, type Distribution } from "../src/scores/distribution.ts";

// D1 sends a single row of small tuples across the binding. The primary keys
// limit each day's lookups to 21 score buckets and 27 possible first choices.
const scoreBuckets = `
  SELECT json_group_array(json_array(points, players)) FROM daily_scores WHERE day = ?
`;
const guessBuckets = `
  SELECT json_group_array(json_array(turn, gap, players)) FROM daily_first_guesses WHERE day = ?
`;

export async function dailyScores(db: D1Database, date: string, result?: Submission): Promise<Distribution> {
  const statements = [];

  if (result) {
    const id = result.submissionId.toLowerCase();

    // D1 runs this batch in one transaction. Check the receipt before inserting
    // it so retries, including two tabs finishing together, count only once.
    if (result.firstGuesses) {
      statements.push(
        db
          .prepare(
            `
        INSERT INTO daily_first_guesses (day, turn, gap, players)
        SELECT ?, key + 1, value, 1 FROM json_each(?)
        WHERE type = 'integer' AND NOT EXISTS (SELECT 1 FROM receipts WHERE day = ? AND id = ?)
        ON CONFLICT (day, turn, gap) DO UPDATE SET players = players + 1
      `
          )
          .bind(date, JSON.stringify(result.firstGuesses), date, id)
      );
    }

    statements.push(
      db
        .prepare(
          `
      INSERT INTO receipts (day, id, points) VALUES (?, ?, ?)
      ON CONFLICT (day, id) DO NOTHING
    `
        )
        .bind(date, id, pointsFor(result, Rules.Figures))
    );
    statements.push(
      db.prepare(`SELECT (${scoreBuckets}) AS scores, (${guessBuckets}) AS guesses`).bind(date, date)
    );
  } else {
    // The public scoreboard does not read or expose any first guesses.
    statements.push(db.prepare(`SELECT (${scoreBuckets}) AS scores`).bind(date));
  }

  const rows = await db.batch<{ scores: string; guesses?: string }>(statements);
  const totals = rows[rows.length - 1].results[0];
  const counts = emptyCounts();

  for (const [points, players] of JSON.parse(totals.scores)) {
    counts[points / Rules.MissCost] = players;
  }

  if (!totals.guesses) {
    return { date, counts };
  }

  const gapCounts = emptyGapCounts();

  for (const [turn, gap, players] of JSON.parse(totals.guesses)) {
    gapCounts[turn - 1][gap] = players;
  }

  return { date, counts, gapCounts };
}
