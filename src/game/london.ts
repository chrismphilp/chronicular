import { Milliseconds } from "./time.ts";

const timeZone = "Europe/London";

const calendar = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  hourCycle: "h23",
});

export function londonDay(instant = new Date()): string {
  const [day, month, year] = calendar.format(instant).split("/");

  return `${year}-${month}-${day}`;
}

export function nextMidnight(date: string): number {
  const tomorrow = new Date(date);

  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  // At 00:00 UTC London reads 00 in winter and 01 in summer. Use tomorrow's
  // offset, since the clocks may have changed during this puzzle.
  const hoursAhead = Number(clock.format(tomorrow));

  return tomorrow.getTime() - hoursAhead * Milliseconds.Hour;
}
