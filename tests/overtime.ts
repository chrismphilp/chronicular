import { expect, type Page } from "@playwright/test";
import { londonDay, nextMidnight } from "../src/game/london";
import { dailyPuzzle } from "../src/game/schedule";

// Load the first overtime line-up via rollover, even before its release.
export async function loadOvertimeRound(page: Page) {
  const today = await (await page.request.get("/api/puzzle")).json();
  const midnight = nextMidnight(today.date);
  const { lineup: cast } = await dailyPuzzle("2026-12-28");
  const date = londonDay(new Date(Math.max(midnight, Date.parse("2026-12-28"))));

  await page.clock.install({ time: new Date(midnight - 60_000) });
  await page.route("**/api/puzzle", (route) => route.fulfill({ json: { date, lineup: cast } }));
  await page.goto("/");
  await page.clock.fastForward(61_000);
  await expect(page.locator("time")).toHaveAttribute("datetime", date);

  return { date, lineup: cast };
}
