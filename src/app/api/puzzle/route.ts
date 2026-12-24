import { dailyPuzzle } from "@/game/draw";

export function GET() {
  return Response.json(dailyPuzzle(), { headers: { "Cache-Control": "no-store" } });
}
