import { useEffect, useReducer, useRef, useState } from "react";
import { collect } from "@/collection/library";
import { saveCompletion } from "@/game/completion";
import { recordScore } from "@/game/history";
import type { Submission } from "@/game/score";
import { RoundStatus, Screen, type GameState } from "@/game/state";
import type { Distribution } from "./distribution";
import { submitScore } from "./submit";

export enum ScoreStatus {
  Loading = "loading",
  Ready = "ready",
  Unavailable = "unavailable",
}

export type Scores =
  | { status: ScoreStatus.Loading }
  | { status: ScoreStatus.Ready; counts: number[]; gapCounts?: number[][] }
  | { status: ScoreStatus.Unavailable; retry: () => void };

export function useScores(game: GameState, scoresUrl?: string): Scores {
  const {
    status,
    screen,
    puzzle: { date },
    guesses,
    timeouts,
    overtimes,
    turns,
  } = game;
  const saved = useRef<Submission | undefined>(undefined);
  const [attempt, retry] = useReducer((n: number) => n + 1, 0);
  const [response, setResponse] = useState<{ date: string; attempt: number; data?: Distribution }>();

  useEffect(() => {
    if (status !== RoundStatus.Finished) {
      return;
    }

    // Keep the same receipt on retries even when local storage is blocked.
    if (saved.current?.date !== date) {
      saved.current = saveCompletion({ date, guesses, timeouts, overtimes, turns });
      recordScore(saved.current);
      collect(saved.current, game.puzzle);
    }

    if (screen !== Screen.Complete) {
      return;
    }

    const request = new AbortController();

    submitScore(saved.current, request.signal, scoresUrl).then(
      (data) => {
        if (!request.signal.aborted) {
          setResponse({ date, attempt, data });
        }
      },
      () => {
        if (!request.signal.aborted) {
          setResponse({ date, attempt });
        }
      }
    );

    return () => request.abort();
  }, [date, status, screen, guesses, timeouts, overtimes, turns, attempt, scoresUrl, game.puzzle]);

  if (response?.date !== date || response.attempt !== attempt) {
    return { status: ScoreStatus.Loading };
  }

  if (!response.data) {
    return { status: ScoreStatus.Unavailable, retry };
  }

  return { status: ScoreStatus.Ready, counts: response.data.counts, gapCounts: response.data.gapCounts };
}
