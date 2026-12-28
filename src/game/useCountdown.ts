import { Milliseconds } from "./time";
import { useEffect, useState, type Dispatch } from "react";
import { timeLeft, type TurnClock } from "./clock";
import { Action, type GameAction } from "./state";

export function useCountdown(clock: TurnClock, dispatch: Dispatch<GameAction>) {
  const [seconds, setSeconds] = useState(() => Math.ceil(clock.remainingMs / Milliseconds.Second));

  useEffect(() => {
    if (clock.deadline === undefined) {
      return;
    }

    let timer: number;

    function refresh() {
      const ms = timeLeft(clock, performance.now());

      if (ms === 0) {
        dispatch({ type: Action.Expire });

        return;
      }

      setSeconds(Math.ceil(ms / Milliseconds.Second));
      // Wake at the next whole second. Delayed ticks never extend a turn.
      timer = window.setTimeout(refresh, Math.ceil(ms % Milliseconds.Second) || Milliseconds.Second);
    }

    timer = window.setTimeout(refresh, 0);

    return () => window.clearTimeout(timer);
  }, [clock, dispatch]);

  return seconds;
}
