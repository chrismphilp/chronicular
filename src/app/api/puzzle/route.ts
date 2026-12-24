import { dailyPuzzle } from "@/game/schedule";

export function GET() {
  return Response.json(dailyPuzzle(), { headers: { "Cache-Control": "no-store" } });
}
