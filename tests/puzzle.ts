import type { Page } from "@playwright/test";
import type { Figure } from "../src/game/figures";
import { londonDay, nextMidnight } from "../src/game/london";
import type { Puzzle } from "../src/game/puzzle";
import { dailyPuzzle } from "../src/game/schedule";

// Sort the visible people independently of the game's insertion logic.
export function expectedPlacements(people: readonly Figure[]) {
  return people.map((person, index) => {
    const visible = people.slice(0, index + 1).sort((a, b) => a.yearOfBirth - b.yearOfBirth);

    return { person, index, gap: visible.indexOf(person) };
  });
}

export async function prepareMidnight(page: Page, remainingMs: number) {
  const today: Puzzle = await (await page.request.get("/api/puzzle")).json();
  const midnight = nextMidnight(today.date);
  const tomorrow = await dailyPuzzle(londonDay(new Date(midnight)));

  await page.clock.install({ time: new Date(midnight - remainingMs) });
  await page.route("**/api/puzzle", (route) => route.fulfill({ json: tomorrow }));

  return { today, tomorrow };
}
