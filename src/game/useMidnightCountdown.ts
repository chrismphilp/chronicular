import { useEffect, useState } from "react";
import { nextMidnight } from "./london";

function remainingTime(midnight: number): string {
  const seconds = Math.ceil((midnight - Date.now()) / 1000);
  if (seconds <= 0) return "00:00:00";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours, minutes, seconds % 60].map((part) => String(part).padStart(2, "0")).join(":");
}

export function useMidnightCountdown(date: string) {
  const midnight = nextMidnight(date);
  const [time, setTime] = useState(() => remainingTime(midnight));

  useEffect(() => {
    function update() {
      setTime(remainingTime(midnight));
    }

    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [midnight]);

  return time;
}
