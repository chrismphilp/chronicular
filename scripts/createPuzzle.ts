import { writeFileSync } from "node:fs";
import { drawPuzzle } from "../src/game/draw.ts";
import { londonDay } from "../src/game/london.ts";
import { puzzlePath } from "../src/game/schedule.ts";

const date = process.argv[2] ?? londonDay();
const path = puzzlePath(date);
const puzzle = drawPuzzle(date);

// Never overwrite an edited lineup.
writeFileSync(path, JSON.stringify(puzzle, null, 2) + "\n", { flag: "wx" });
console.log(`Created ${path}`);
