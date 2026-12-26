import { expect, test, type Page } from "@playwright/test";
import { StorageKey } from "../src/game/completion";
import { validSubmission } from "../src/game/score";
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
  expect(await other.evaluate(() => Object.keys(localStorage))).toEqual([StorageKey.Instructions]);

  await page.goto("/");
  await finish(page, today);
  await expect(other.getByText("100 / 100 points")).toBeVisible();
  await expect(other.locator("[data-gap]")).toHaveCount(0);
  const storage = await page.evaluate(() => ({ ...localStorage }));
  expect(Object.keys(storage).sort()).toEqual([StorageKey.Completion, StorageKey.Instructions]);
  const saved = JSON.parse(storage[StorageKey.Completion]);
  expect(saved).toMatchObject({ date: today.date, guesses: 7, timeouts: 0 });
  expect(validSubmission(saved)).toBe(true);
  await expect(page.getByRole("slider", { name: "Daily score distribution" })).toHaveValue("100");
  await expect(other.getByRole("slider", { name: "Daily score distribution" })).toHaveValue("100");
});

test("the completed game unlocks at London midnight, even in another timezone", async ({ page, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  const midnight = nextMidnight(today.date);
  const tomorrow = await dailyPuzzle(londonDay(new Date(midnight)));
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
  await page.getByRole("button", { name: "Got it" }).press("Enter");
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

test("a returning player never sees the title while the game downloads", async ({ page, request }) => {
  const { date } = await (await request.get("/api/puzzle")).json();
  await page.addInitScript((date) => {
    localStorage.setItem("chronicular:completion:v1", JSON.stringify({ date, guesses: 9, timeouts: 0 }));
  }, date);

  const downloads = Promise.withResolvers<void>();
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await downloads.promise;
    await route.continue();
  });

  const root = page.locator("html");
  const flag = page.locator('[data-scenery] svg[viewBox="0 0 20 16"]');
  let before;
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.getByText("Play daily")).toBeAttached();
    await expect(root).toHaveAttribute("data-restoring", "");
    await expect(page.getByText("Play daily")).toBeHidden();
    await expect(page.locator("[data-person]").first()).toBeHidden();
    await expect(flag).toBeVisible();
    before = await flag.boundingBox();
  } finally {
    downloads.resolve();
  }

  await expect(page.getByText("90 / 100 points")).toBeVisible();
  await expect(page.locator("figure")).toHaveCount(7);
  await expect(root).not.toHaveAttribute("data-restoring");
  expect(await flag.boundingBox()).toEqual(before);
  await page.getByRole("button", { name: "Chronicular home" }).press("Enter");
  await expect(page.getByRole("button", { name: "View results" })).toBeVisible();
});

test("a refresh reveals the score and timeline together when the last figure loads", async ({ page, request }) => {
  const { date, lineup }: Puzzle = await (await request.get("/api/puzzle")).json();
  await page.goto("/");
  await page.addInitScript(({ key, date }) => {
    localStorage.setItem(key, JSON.stringify({ date, guesses: 9, timeouts: 0 }));
  }, { key: StorageKey.Completion, date });

  const last = Promise.withResolvers<void>();
  await page.route(lineup[0].sprites.standing, async (route) => {
    await last.promise;
    await route.continue();
  });

  const score = page.getByText("90 / 100 points");
  const chart = page.locator('input[aria-label="Daily score distribution"]');
  const figures = page.locator("figure img");
  try {
    await page.reload({ waitUntil: "commit" });
    await expect(chart).toBeAttached();
    await expect(figures).toHaveCount(lineup.length);
    await expect(score).toBeHidden();
    await expect(page.locator("figcaption").first()).toBeHidden();
    await expect(page.locator("[data-scenery]")).toBeVisible();
  } finally {
    last.resolve();
  }

  await expect(score).toBeVisible();
  await expect(chart).toBeVisible();
  expect(await figures.evaluateAll((images: HTMLImageElement[]) =>
    images.every((image) => image.naturalWidth > 0),
  )).toBe(true);
});
