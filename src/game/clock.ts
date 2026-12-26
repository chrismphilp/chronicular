import { Rules } from "./puzzle.ts";

export type TurnClock = {
  remainingMs: number;
  deadline?: number;
  // Only the active opening turn accepts input without a deadline.
  untimed?: true;
};

export function freshClock(): TurnClock {
  return { remainingMs: Rules.SecondsPerFigure * 1000 };
}

export function resume(clock: TurnClock, now: number): TurnClock {
  if (clock.deadline !== undefined) return clock;
  return { ...clock, deadline: now + clock.remainingMs };
}

export function timeLeft(clock: TurnClock, now: number) {
  if (clock.deadline === undefined) return clock.remainingMs;
  return Math.max(0, clock.deadline - now);
}

export function pause(clock: TurnClock, now: number): TurnClock {
  return { remainingMs: timeLeft(clock, now) };
}
