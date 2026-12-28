import { requestSignal } from "@/request";
import { Rules } from "@/game/puzzle";
import { firstGuesses, pointsFor, scoredAttempts, type Submission } from "@/game/score";
import { validDistribution, validGapCounts } from "./distribution";

function scoresURL() {
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    return "http://127.0.0.1:8787/scores";
  }

  return "https://chronicular-scores.chrismphilp.workers.dev/scores";
}

export async function submitScore(submission: Submission, signal: AbortSignal, url = scoresURL()) {
  const { date, timeouts, submissionId } = submission;
  const guesses = scoredAttempts(submission);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date,
      guesses,
      timeouts,
      submissionId,
      firstGuesses: firstGuesses(submission.turns),
    }),
    credentials: "omit",
    signal: requestSignal(signal),
  });

  if (!response.ok) {
    throw new Error("Cannot submit score");
  }

  const data: unknown = await response.json();
  const points = pointsFor(submission, Rules.Figures);

  if (!validDistribution(data, date, points)) {
    throw new Error("Invalid score distribution");
  }

  if (!validGapCounts(data.gapCounts)) {
    delete data.gapCounts;
  }

  return data;
}
