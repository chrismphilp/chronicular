export enum Seconds {
  Minute = 60,
  Hour = 3_600,
  Day = 86_400,
}

export enum Milliseconds {
  Second = 1_000,
  Minute = Seconds.Minute * Second,
  Hour = Seconds.Hour * Second,
  Day = Seconds.Day * Second,
}

// ISO dates are calendar labels. London clock changes don't affect the gap.
export function calendarDayNumber(date: string) {
  return Date.parse(date) / Milliseconds.Day;
}
