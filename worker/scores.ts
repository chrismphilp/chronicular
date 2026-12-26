import type { D1Database } from "@cloudflare/workers-types";
import { Rules } from "../src/game/puzzle.ts";
import { pointsFor, type Submission } from "../src/game/score.ts";
import { emptyCounts, type Distribution } from "../src/scores/distribution.ts";

type Bucket = { points: number; players: number };

export async function dailyScores(db: D1Database, date: string, result?: Submission): Promise<Distribution> {
  const select = db.prepare("SELECT points, players FROM daily_scores WHERE day = ?").bind(date);
  const statements = [select];
  if (result) {
    const record = db.prepare(`
      INSERT INTO receipts (day, id, points) VALUES (?, ?, ?)
      ON CONFLICT (day, id) DO NOTHING
    `);
    statements.unshift(record.bind(date, result.submissionId.toLowerCase(), pointsFor(result, Rules.Figures)));
  }

  // Read the distribution in the same transaction as the insert and its trigger.
  const rows = await db.batch<Bucket>(statements);
  const counts = emptyCounts();
  for (const { points, players } of rows[rows.length - 1].results) {
    counts[points / Rules.MissCost] = players;
  }
  return { date, counts };
}
