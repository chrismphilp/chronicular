import calendar from "@/data/collection.json";
import { figures } from "@/game/figures";
import { londonDay, nextMidnight } from "@/game/london";
import { portraitLabel } from "@/game/portraits";

// One cacheable list of names per year of play. Never publish upcoming lineups.
export async function GET(request: Request) {
  const year = new URL(request.url).searchParams.get("year");
  const today = londonDay();
  if (!year || !/^\d{4}$/.test(year) || year > today.slice(0, 4)) return new Response(null, { status: 404 });
  const labels = new Map<string, readonly (string | undefined)[]>();
  for (const person of figures) labels.set(person.id, portraitLabel(person));
  for (const [date, lineup] of Object.entries(calendar.days)) {
    if (date < today && date.startsWith(year)) {
      for (const entry of lineup) labels.set(entry[0], entry);
    }
  }
  // The current year's index grows when yesterday's puzzle becomes public.
  let maxAge = 86400;
  if (today.startsWith(year)) maxAge = Math.max(0, Math.floor((nextMidnight(today) - Date.now()) / 1000));
  return Response.json([...labels.values()], { headers: { "Cache-Control": `public, max-age=${maxAge}` } });
}
