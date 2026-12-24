import { connection } from "next/server";
import { dailyPuzzle } from "@/game/schedule";
import { Parade } from "@/landing/Parade";
import { Chronicular } from "./Chronicular";

export default async function Page() {
  await connection();
  return <Chronicular puzzle={dailyPuzzle()} parade={<Parade />} />;
}
