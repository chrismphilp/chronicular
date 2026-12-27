import { validDate } from "@/game/history";
import { londonDay } from "@/game/london";
import { portraitLabel } from "@/game/portraits";
import { dailyPuzzle } from "@/game/schedule";

// Upgrade old local scores with labels only. A tap requests one full profile.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const date = params.get("date");
  if (!date || !validDate(date) || date >= londonDay()) return new Response(null, { status: 404 });
  const { lineup } = await dailyPuzzle(date);
  const id = params.get("id");
  if (!id) return Response.json({ date, lineup: lineup.map(portraitLabel) });
  const person = lineup.find((figure) => figure.id === id);
  if (!person) return new Response(null, { status: 404 });
  return Response.json(person, { headers: { "Cache-Control": "public, max-age=86400" } });
}
