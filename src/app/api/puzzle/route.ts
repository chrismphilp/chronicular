import { dailyPuzzle } from "@/game/schedule";

export async function GET() {
  return Response.json(await dailyPuzzle(), { headers: { "Cache-Control": "no-store" } });
}
