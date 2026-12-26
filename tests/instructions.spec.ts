import { expect, test } from "@playwright/test";
import { StorageKey } from "../src/game/completion";
import { activate } from "./input";

test.use({ storageState: { cookies: [], origins: [] } });

test("the first visit shows the placement example once and help can reopen it", async ({ page, isMobile }) => {
  await page.goto("/");
  const guide = page.getByRole("dialog", { name: "How to play" });
  const example = guide.getByRole("img", { name: /1809.*between 1769 and 1879/ });
  await expect(example).toBeVisible();
  await expect(page.locator('[role="timer"]')).toHaveCount(0);
  const dismiss = guide.getByRole("button", { name: "Got it" });
  await expect(dismiss).toBeInViewport({ ratio: 1 });
  await activate(dismiss, isMobile);
  await expect(guide).toBeHidden();
  expect(await page.evaluate((key) => localStorage.getItem(key), StorageKey.Completion)).toBeNull();

  await page.reload();
  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await expect(page.getByRole("heading", { name: "Figure 1 of 7" })).toBeVisible();
  await activate(page.getByRole("button", { name: "How to play" }), isMobile);
  await expect(example).toBeVisible();
  await activate(guide.getByText("More rules"), isMobile);
  await expect(guide.getByText(/costs 5 points/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(guide).toBeHidden();
});

test("a player with a saved result predating the guide goes straight to the results", async ({ page, request }) => {
  const { date } = await (await request.get("/api/puzzle")).json();
  await page.addInitScript(({ key, date }) => {
    localStorage.setItem(key, JSON.stringify({ date, guesses: 7, timeouts: 0 }));
  }, { key: StorageKey.Completion, date });
  await page.goto("/");
  await expect(page.getByText("100 / 100 points")).toBeVisible();
  await expect(page.locator("dialog")).toBeHidden();
});
