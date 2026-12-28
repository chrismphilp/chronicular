import { HttpStatus } from "@/httpStatus";
import { Milliseconds, Seconds } from "@/game/time";
import calendar from "@/data/collection.json";
import { calendarYear } from "@/game/dates";
import { figures } from "@/game/figures";
import { londonDay, nextMidnight } from "@/game/london";
import { portraitLabel } from "@/collection/portraits";

// One cacheable list of names per year of play. Never publish upcoming line-ups.
export async function GET(request: Request) {
  const year = new URL(request.url).searchParams.get("year");
  const today = londonDay();

  if (!year || !/^\d{4}$/.test(year) || year > calendarYear(today)) {
    return new Response(null, { status: HttpStatus.NotFound });
  }

  const labels = new Map<string, readonly (string | undefined)[]>();

  for (const person of figures) {
    labels.set(person.id, portraitLabel(person));
  }

  for (const [date, entries] of Object.entries(calendar.days)) {
    if (date < today && date.startsWith(year)) {
      for (const entry of entries) {
        labels.set(entry[0], entry);
      }
    }
  }

  // The current year's index grows when yesterday's puzzle becomes public.
  let maxAge = Seconds.Day;

  if (today.startsWith(year)) {
    maxAge = Math.max(0, Math.floor((nextMidnight(today) - Date.now()) / Milliseconds.Second));
  }

  return Response.json([...labels.values()], { headers: { "Cache-Control": `public, max-age=${maxAge}` } });
}
