import { writeFileSync } from "node:fs";
import { londonDay } from "../src/game/london.ts";
import { dailyPuzzle } from "../src/game/schedule.ts";

const date = process.argv[2] ?? londonDay();
const puzzle = await dailyPuzzle(date);
const path = `src/data/puzzles/${puzzle.date}.json`;

// Never overwrite an edited line-up.
writeFileSync(path, JSON.stringify(puzzle, null, 2) + "\n", { flag: "wx" });
console.log(`Created ${path}`);
