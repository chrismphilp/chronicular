import { expect, test, type Page } from "@playwright/test";
import { dailyPuzzle } from "../src/game/schedule";
import { londonDay, nextMidnight } from "../src/game/london";
import type { Puzzle } from "../src/game/puzzle";

test.use({ timezoneId: "America/Los_Angeles" });

async function finish(page: Page, puzzle: Puzzle) {
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  const years: number[] = [];
  for (const { year } of puzzle.lineup) {
    const gap = years.filter((placed) => placed < year).length;
    await page.locator("[data-gap]").nth(gap).press("Enter");
    years.push(year);
  }
  await expect(page.getByText("100 / 100 points")).toBeVisible();
}

test("only the completed result is stored and it locks other open tabs", async ({ page, context, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  const other = await context.newPage();
  await other.goto("/");
  await other.getByRole("button", { name: "Play daily" }).press("Enter");
  await other.locator("[data-gap]").press("Enter");
  await expect(other.locator("figure")).toHaveCount(1);
  expect(await other.evaluate(() => localStorage.length)).toBe(0);

  await page.goto("/");
  await finish(page, today);
  await expect(other.getByText("100 / 100 points")).toBeVisible();
  await expect(other.locator("[data-gap]")).toHaveCount(0);
  const items = await page.evaluate(() => Object.values(localStorage).map((item) => JSON.parse(item)));
  expect(items).toEqual([{ date: today.date, guesses: 7, timeouts: 0 }]);
});

test("the completed game unlocks at London midnight, even in another timezone", async ({ page, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  const midnight = nextMidnight(today.date);
  const tomorrow = dailyPuzzle(londonDay(new Date(midnight)));
  await page.clock.install({ time: new Date(midnight - 60_000) });
  await page.route("**/api/puzzle", (route) => route.fulfill({ json: tomorrow }));
  await page.goto("/");
  await finish(page, today);

  const countdown = page.getByRole("timer", { name: "Next puzzle in" });
  await expect(countdown).toHaveText(/^00:0[01]:\d\d$/);
  await page.clock.fastForward(61_000);
  await expect(page.locator("time")).toHaveAttribute("datetime", tomorrow.date);
  await expect(countdown).toHaveCount(0);
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await expect(page.getByRole("heading", { name: tomorrow.lineup[0].name })).toBeVisible();
  await expect(page.locator("figure")).toHaveCount(0);
});

test("unavailable storage still leaves the current tab locked", async ({ page, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  await finish(page, today);
  await page.getByRole("button", { name: "Chronicular home" }).press("Enter");
  await page.getByRole("button", { name: "View results" }).press("Enter");
  await expect(page.getByText("100 / 100 points")).toBeVisible();
});

test("a malformed saved score cannot lock a new puzzle", async ({ page }) => {
  await page.goto("/");
  const date = await page.locator("time").getAttribute("datetime");
  await page.evaluate((date) => {
    localStorage.setItem("chronicular:completion:v1", JSON.stringify({ date, guesses: -9, timeouts: 20 }));
  }, date);
  await page.reload();
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Figure 1 of 7" })).toBeVisible();
});
