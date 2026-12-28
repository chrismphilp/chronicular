import { Milliseconds, Seconds } from "./time";
import { useEffect, useState } from "react";
import { nextMidnight } from "./london";

function remainingTime(midnight: number): string {
  const seconds = Math.ceil((midnight - Date.now()) / Milliseconds.Second);

  if (seconds <= 0) {
    return "00:00:00";
  }

  const hours = Math.floor(seconds / Seconds.Hour);
  const minutes = Math.floor((seconds % Seconds.Hour) / Seconds.Minute);

  return [hours, minutes, seconds % Seconds.Minute].map((part) => String(part).padStart(2, "0")).join(":");
}

export function useMidnightCountdown(date: string) {
  const midnight = nextMidnight(date);
  const [time, setTime] = useState(() => remainingTime(midnight));

  useEffect(() => {
    function update() {
      setTime(remainingTime(midnight));
    }

    const timer = window.setInterval(update, Milliseconds.Second);

    document.addEventListener("visibilitychange", update);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [midnight]);

  return time;
}
