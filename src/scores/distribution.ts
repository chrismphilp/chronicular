import { Rules } from "../game/puzzle.ts";

export type Distribution = {
  date: string;
  counts: number[];
  gapCounts?: number[][];
};

// Row zero is the first real choice, with one person already on the timeline.
export function emptyGapCounts(): number[][] {
  return Array.from({ length: Rules.Figures - 1 }, (_, i) => Array(i + 2).fill(0));
}

export function validGapCounts(value: unknown): value is number[][] {
  return (
    Array.isArray(value) &&
    value.length === Rules.Figures - 1 &&
    value.every(
      (row, i) =>
        Array.isArray(row) && row.length === i + 2 && row.every((n) => Number.isSafeInteger(n) && n >= 0)
    )
  );
}

export function emptyCounts(): number[] {
  return Array(Rules.MaxScore / Rules.MissCost + 1).fill(0);
}

export function validDistribution(value: unknown, date: string, points: number): value is Distribution {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<Distribution>;

  return (
    data.date === date &&
    Array.isArray(data.counts) &&
    data.counts.length === Rules.MaxScore / Rules.MissCost + 1 &&
    data.counts[points / Rules.MissCost] > 0 &&
    data.counts.every((n) => Number.isSafeInteger(n) && n >= 0)
  );
}

export function standing(counts: number[], points: number): string {
  const total = counts.reduce((sum, n) => sum + n, 0);

  if (total === 1) {
    return "First to finish today!";
  }

  const index = points / Rules.MissCost;
  const ahead = counts.slice(index + 1).reduce((sum, n) => sum + n, 0);
  let prefix = "Rank";

  if (counts[index] > 1) {
    prefix = "Joint";
  }

  return `${prefix} #${(ahead + 1).toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")} today`;
}

export function describeScore(points: number, count: number) {
  let label = "scores";

  if (count === 1) {
    label = "score";
  }

  return `${points} points · ${count.toLocaleString("en-GB")} ${label}`;
}
