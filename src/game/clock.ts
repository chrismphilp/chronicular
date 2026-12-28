import { Milliseconds } from "./time.ts";
import { Rules } from "./puzzle.ts";

export type TurnClock = {
  remainingMs: number;
  deadline?: number;
  // The opening turn and overtime accept input without a deadline until paused.
  untimed?: true;
};

export function freshClock(): TurnClock {
  return { remainingMs: Rules.SecondsPerFigure * Milliseconds.Second };
}

// A stopped clock at zero stays in overtime through help and home.
export function inOvertime(clock: TurnClock) {
  return clock.remainingMs === 0;
}

export function resume(clock: TurnClock, now: number): TurnClock {
  if (clock.deadline !== undefined) {
    return clock;
  }

  if (inOvertime(clock)) {
    return { ...clock, untimed: true };
  }

  return { ...clock, deadline: now + clock.remainingMs };
}

export function timeLeft(clock: TurnClock, now: number) {
  if (clock.deadline === undefined) {
    return clock.remainingMs;
  }

  return Math.max(0, clock.deadline - now);
}

export function pause(clock: TurnClock, now: number): TurnClock {
  return { remainingMs: timeLeft(clock, now) };
}
