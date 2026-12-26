import { connection } from "next/server";
import { dailyPuzzle } from "@/game/schedule";
import { Parade } from "@/landing/Parade";
import { RestoreGuard } from "./RestoreGuard";
import { Chronicular } from "./Chronicular";

export default async function Page() {
  await connection();
  const puzzle = await dailyPuzzle();
  return (
    <>
      <RestoreGuard date={puzzle.date} />
      <Chronicular puzzle={puzzle} parade={<Parade />} scoresUrl={process.env.SCORES_URL} />
    </>
  );
}
