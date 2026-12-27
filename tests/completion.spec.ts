import { expect, test, type Page } from "@playwright/test";
import { StorageKey } from "../src/game/completion";
import { validSubmission } from "../src/game/score";
import { dailyPuzzle } from "../src/game/schedule";
import { londonDay, nextMidnight } from "../src/game/london";
import type { Puzzle } from "../src/game/puzzle";
import { activate } from "./input";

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
  await expect(page.locator('[data-perfect="true"] [data-filled="true"]')).toHaveCount(7);
  await expect(other.locator('[data-perfect="true"] [data-filled="true"]')).toHaveCount(7);
  await expect(other.getByRole("main")).toHaveAttribute("data-celebrating", "false");
  await expect(other.locator("[data-gap]")).toHaveCount(0);
  const storage = await page.evaluate(() => ({ ...localStorage }));
  expect(Object.keys(storage).sort()).toEqual([
    StorageKey.Collection, StorageKey.Completion, StorageKey.History, StorageKey.Instructions,
  ]);
  expect(JSON.parse(storage[StorageKey.History])).toEqual({ [today.date]: 100 });
  const saved = JSON.parse(storage[StorageKey.Completion]);
  expect(saved).toMatchObject({ date: today.date, guesses: 7, timeouts: 0 });
  expect(validSubmission(saved)).toBe(true);
  await expect(page.getByRole("slider", { name: "Daily score distribution" })).toHaveValue("100");
  await expect(other.getByRole("slider", { name: "Daily score distribution" })).toHaveValue("100");
});

test("Statistics opens on the title screen and stays out of timed play", async ({ page, isMobile }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Statistics" });
  await activate(button, isMobile);
  const dialog = page.getByRole("dialog", { name: "Statistics" });
  await expect(dialog.locator("dt")).toHaveText(["Average score", "Current streak", "Best streak"]);
  await expect(dialog.locator("dd")).toHaveText(["—", "0", "0"]);
  await expect(dialog.getByRole("heading", { name: "Past scores" })).toBeVisible();
  await expect(dialog).toContainText("Finish your first puzzle to start a streak.");
  await activate(dialog.getByRole("button", { name: "Close statistics" }), isMobile);
  await expect(dialog).toBeHidden();
  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await expect(button).toHaveCount(0);
});

test("Statistics carries the previous result forward and counts a new day once, even offline", async ({ page, request }) => {
  const today: Puzzle = await (await request.get("/api/puzzle")).json();
  const previous = new Date(today.date);
  previous.setUTCDate(previous.getUTCDate() - 1);
  const yesterday = previous.toISOString().slice(0, 10);
  await page.addInitScript(({ key, yesterday }) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ date: yesterday, guesses: 8, timeouts: 0 }));
    }
  }, { key: StorageKey.Completion, yesterday });
  await page.route("**/scores", (route) => route.abort());
  await page.goto("/");
  const button = page.getByRole("button", { name: "Statistics" });
  const dialog = page.getByRole("dialog", { name: "Statistics" });
  await button.press("Enter");
  await expect(dialog.locator("dd")).toHaveText(["95", "1", "1"]);
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await finish(page, today);
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await button.press("Enter");
  await expect(dialog.locator("dd")).toHaveText(["98", "2", "2"]);
  await page.reload();
  await expect(page.getByText("100 / 100 points")).toBeVisible();
  await button.press("Enter");
  await expect(dialog.locator("dd")).toHaveText(["98", "2", "2"]);
  await expect(dialog.locator("time")).toHaveText([new Date(today.date), previous].map((day) =>
    day.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  ));
  await expect(dialog.locator("li span")).toHaveText(["100 / 100", "95 / 100"]);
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
  await page.getByRole("button", { name: "Statistics" }).press("Enter");
  await expect(page.getByRole("dialog").locator("dd")).toHaveText(["100", "1", "1"]);
  await page.keyboard.press("Escape");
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
  await page.getByRole("button", { name: "Switch to dark mode" }).press("Enter");
  await expect(page.getByRole("main")).toHaveAttribute("data-theme", "dark");
  await finish(page, today);
  await page.getByRole("button", { name: "Chronicular home" }).press("Enter");
  await page.getByRole("button", { name: "View results" }).press("Enter");
  await expect(page.getByText("100 / 100 points")).toBeVisible();
  await page.getByRole("button", { name: "Statistics" }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Statistics" });
  await expect(dialog.locator("dd")).toHaveText(["100", "1", "1"]);
  await expect(dialog).toContainText("Browser storage is unavailable");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Collection" }).press("Enter");
  const collection = page.getByRole("dialog", { name: "Collection" });
  await expect(collection.locator("li button")).toHaveCount(7);
  await expect(collection.locator("li button svg")).toHaveCount(7);
  await expect(collection).toContainText("Storage is unavailable");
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

test("a saved game reveals the score and timeline together when the last figure loads", async ({ page, request }) => {
  const { date, lineup }: Puzzle = await (await request.get("/api/puzzle")).json();
  // Start with a cold cache. The first daily figure can also appear on the homepage.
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
    await page.goto("/", { waitUntil: "commit" });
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
