import { HttpStatus } from "@/httpStatus";
import { Seconds } from "@/game/time";
import { canonicalId } from "@/game/figureId";
import { validDate } from "@/game/dates";
import { londonDay } from "@/game/london";
import { portraitLabel } from "@/collection/portraits";
import { dailyPuzzle } from "@/game/schedule";

// Upgrade old local scores with labels only. A tap requests one full profile.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const date = params.get("date");

  if (!date || !validDate(date) || date >= londonDay()) {
    return new Response(null, { status: HttpStatus.NotFound });
  }

  const { lineup: cast } = await dailyPuzzle(date);
  const id = params.get("id");

  if (!id) {
    return Response.json({ date, lineup: cast.map(portraitLabel) });
  }

  const currentId = canonicalId(id);
  const person = cast.find((figure) => figure.id === currentId);

  if (!person) {
    return new Response(null, { status: HttpStatus.NotFound });
  }

  const headers = { "Cache-Control": `public, max-age=${Seconds.Day}` };

  // A tab opened before the ID migration checks the response against its saved ID.
  if (params.get("v") === "2" && id !== currentId) {
    return Response.json({ ...person, id }, { headers });
  }

  return Response.json(person, { headers });
}
