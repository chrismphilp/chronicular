import { connection } from "next/server";
import { dailyPuzzle, utcDay } from "@/game/puzzle";
import { Chronicular } from "./Chronicular";

export default async function Page() {
  await connection();
  return <Chronicular puzzle={dailyPuzzle(utcDay())} />;
}
