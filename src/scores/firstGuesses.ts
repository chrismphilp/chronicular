import type { Figure } from "../game/figures.ts";
import type { Puzzle } from "../game/puzzle.ts";
import { firstTry, type Turn } from "../game/score.ts";
import { birthPosition, inBirthOrder } from "../game/timeline.ts";

export type FigureStats = {
  person: Figure;
  total: number;
  correct: number;
  mistake?: { count: number; position: string };
  solved: boolean;
  toughest?: string;
  personalBest?: boolean;
};

function position(timeline: Figure[], gap: number) {
  if (gap === 0) {
    return `before ${timeline[0].name}`;
  }

  if (gap === timeline.length) {
    return `after ${timeline[gap - 1].name}`;
  }

  return `between ${timeline[gap - 1].name} and ${timeline[gap].name}`;
}

function toughest(rows: FigureStats[]) {
  const eligible = rows.filter(({ total, correct }) => total > 1 && correct < total);
  const lowest = Math.min(...eligible.map(({ correct, total }) => correct / total));

  return eligible.filter(({ correct, total }) => correct / total === lowest);
}

export function firstGuessStats({ lineup: cast }: Puzzle, turns: Turn[], gapCounts: number[][]) {
  const rows: FigureStats[] = [];

  for (const [i, counts] of gapCounts.entries()) {
    const turn = i + 1;
    const person = cast[turn];
    // Later additions to the timeline were not options for this guess.
    const timeline = inBirthOrder(cast.slice(0, turn));
    const answer = birthPosition(timeline, person);
    const total = counts.reduce((sum, count) => sum + count, 0);

    if (!total) {
      continue;
    }

    const row: FigureStats = {
      person,
      total,
      correct: counts[answer],
      solved: Boolean(turns[turn] && firstTry(turns[turn])),
    };

    for (const [gap, count] of counts.entries()) {
      if (gap !== answer && count > (row.mistake?.count ?? 0)) {
        row.mistake = { count, position: position(timeline, gap) };
      }
    }

    rows.push(row);
  }

  const hardest = toughest(rows);

  for (const row of hardest) {
    row.toughest = "Toughest today";

    if (hardest.length > 1) {
      row.toughest = "Joint toughest today";
    }
  }

  for (const row of toughest(rows.filter((row) => row.solved))) {
    row.personalBest = true;
  }

  return rows;
}
