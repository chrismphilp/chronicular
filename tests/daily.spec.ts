import { expect, test } from "@playwright/test";
import { dailyPuzzle } from "../src/game/schedule";
import { londonDay, nextMidnight } from "../src/game/london";
import { usesOvertime, type Puzzle } from "../src/game/puzzle";
import { activate } from "./input";

test("a fresh page loads only the title sprites and today's two poses", async ({ page }) => {
  const requested = new Set<string>();
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/art/figures/")) requested.add(path);
  });

  await page.goto("/", { waitUntil: "networkidle" });
  const title = await page.locator('img[src^="/art/figures/"]').evaluateAll((images) =>
    images.map((image) => image.getAttribute("src")),
  );
  const date = await page.locator("time").getAttribute("datetime");
  if (!date) throw new Error("Missing daily date");
  const poses = (await dailyPuzzle(date)).lineup.flatMap(({ sprites }) => [sprites.standing, sprites.seated]);

  expect(title).toHaveLength(7);
  expect(requested).toEqual(new Set([...title, ...poses]));
});

test("an idle tab requests a new draw only at midnight in London", async ({ page, request, isMobile }) => {
  const response = await request.get("/api/puzzle");
  expect(response.ok()).toBe(true);
  const today: Puzzle = await response.json();
  expect(today).toEqual(await dailyPuzzle(today.date));

  const midnight = nextMidnight(today.date);
  const tomorrow = structuredClone(await dailyPuzzle(londonDay(new Date(midnight))));
  // A scheduled ID need not match either sprite filename.
  const first = tomorrow.lineup[0];
  first.id = "opening-figure";
  await page.clock.install({ time: new Date(midnight - 60_000) });

  let requests = 0;
  await page.route("**/api/puzzle", (route) => {
    requests++;
    return route.fulfill({ json: tomorrow });
  });

  await page.goto("/");
  await expect(page.locator("time")).toHaveAttribute("datetime", today.date);
  await page.waitForLoadState("networkidle");
  expect(requests).toBe(0);

  await page.clock.fastForward(61_000);
  await expect(page.locator("time")).toHaveAttribute("datetime", tomorrow.date);
  expect(requests).toBe(1);

  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await expect(page.getByRole("heading", { name: first.name })).toBeVisible();
  const turn = page.getByRole("region", { name: "Current figure" });
  await expect(turn.locator("button img")).toHaveAttribute("src", first.sprites.seated);
  await expect(turn.locator("[hidden] img")).toHaveAttribute("src", first.sprites.standing);
  await activate(page.getByRole("button", { name: "Start the timeline" }), isMobile);
  await expect(page.locator("figure img")).toHaveAttribute("src", first.sprites.standing);
});

test("midnight closes a live round even when the next download is interrupted", async ({ page, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  const midnight = nextMidnight(today.date);
  const tomorrow = await dailyPuzzle(londonDay(new Date(midnight)));
  await page.clock.install({ time: new Date(midnight - 15_000) });
  await page.route("**/api/puzzle", (route) => route.fulfill({ json: tomorrow }));
  await page.route("**/api/puzzle", (route) => route.abort(), { times: 1 });

  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await page.locator("[data-gap]").press("Enter");
  await expect(page.locator("figure")).toHaveCount(1);
  const failure = page.waitForEvent("requestfailed", (req) => req.url().endsWith("/api/puzzle"));
  await page.clock.fastForward(16_000);
  await failure;
  await expect(page.getByRole("button", { name: /Loading puzzle/ })).toBeDisabled();
  await expect(page.locator("[data-gap]")).toHaveCount(0);

  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.locator("time")).toHaveAttribute("datetime", tomorrow.date);
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await expect(page.getByRole("heading", { name: tomorrow.lineup[0].name })).toBeVisible();
  await expect(page.locator("figure")).toHaveCount(0);
});

// At the same instant these islands are a calendar day apart.
for (const timezoneId of ["Pacific/Kiritimati", "Pacific/Honolulu"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });

    test("the London lineup, clues and penalties are identical for every player", async ({ page, request }) => {
      const puzzle: Puzzle = await (await request.get("/api/puzzle")).json();
      expect(puzzle).toEqual(await dailyPuzzle(puzzle.date));
      await page.clock.install({ time: new Date(puzzle.date + "T12:00:00Z") });
      await page.goto("/");
      await page.getByRole("button", { name: "Play daily" }).press("Enter");

      const turn = page.getByRole("region", { name: "Current figure" });
      const years: number[] = [];
      for (const { name, yearOfBirth, facts } of puzzle.lineup) {
        await expect(turn.getByRole("heading")).toHaveText(name);
        await expect(turn.getByRole("listitem")).toHaveText(facts);
        const gap = years.filter((placed) => placed < yearOfBirth).length;
        const gaps = page.locator("[data-gap]");
        if (years.length === 1) await gaps.nth(1 - gap).press("Enter");
        if (years.length === 2) {
          await page.clock.fastForward(30_001);
          if (usesOvertime(puzzle.date)) {
            await expect(page.getByRole("timer").getByText("OVERTIME")).toBeVisible();
            await gaps.nth(gap).press("Enter");
          }
        } else {
          await gaps.nth(gap).press("Enter");
        }
        years.push(yearOfBirth);
      }

      await expect(page.getByText("90 / 100 points")).toBeVisible();
      let expiry = "timed out";
      if (usesOvertime(puzzle.date)) expiry = "in overtime";
      await expect(page.getByText(`5 on the first try · 1 miss · 1 ${expiry}`)).toBeVisible();
      await expect(page.getByRole("slider", { name: "Daily score distribution" })).toHaveValue("90");
    });
  });
}
