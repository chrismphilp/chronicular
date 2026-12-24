import { expect, test } from "@playwright/test";
import { activate } from "./input";
import { dailyPuzzle } from "../src/game/schedule";

test("the theme and rules work on the title screen and during a turn", async ({ page, isMobile }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const timer = page.getByRole("timer", { name: "Time left" });
  const dialog = page.getByRole("dialog");
  function press(name: string) {
    return activate(page.getByRole("button", { name }), isMobile);
  }

  await expect(timer).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Chronicular" })).toBeVisible();
  await expect(main).toHaveAttribute("data-theme", "light");
  await press("Switch to dark mode");
  await expect(main).toHaveAttribute("data-theme", "dark");
  await press("How to play");
  await expect(dialog).toContainText("birth year");
  await expect(dialog).toContainText("30 seconds");
  await press("Got it");
  const date = await page.locator("time").getAttribute("datetime");
  if (!date) throw new Error("Missing daily date");
  await press("Play daily");

  const home = page.getByRole("button", { name: "Chronicular home" });
  await expect(home.locator("img")).toBeVisible();
  await expect(home).toHaveText("");

  const { lineup } = dailyPuzzle(date);
  await expect(main).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("listitem")).toHaveText([...lineup[0].facts]);
  await expect(timer).toBeVisible();
  const sprite = page.getByRole("region", { name: "Current figure" }).locator("button img");
  const darkFilter = await sprite.evaluate((image) => getComputedStyle(image).filter);
  await press("Switch to light mode");
  await expect(main).toHaveAttribute("data-theme", "light");
  await expect(sprite).toHaveCSS("filter", darkFilter);
  await press("Start the timeline");
  await expect(page.getByRole("listitem")).toHaveText([...lineup[1].facts]);
});

test("rules pause the countdown and timeouts place each person just once", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  const timer = page.getByRole("timer", { name: "Time left" });
  await expect(timer).toHaveText("30s");
  await page.clock.fastForward(12_000);
  await expect(timer).toHaveText("18s");
  await page.getByRole("button", { name: "How to play" }).press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.clock.fastForward(36_000);
  await page.keyboard.press("Escape");
  await expect(timer).toHaveAttribute("data-paused", "false");
  await expect(timer).toHaveText("18s");
  await page.clock.fastForward(18_000);
  await expect(page.locator("figure")).toHaveCount(1);
  await expect(page.getByText(/Time’s up/)).toBeVisible();
  await expect(timer).toHaveText("30s");

  for (let count = 2; count <= 7; count++) {
    await page.clock.fastForward(30_000);
    await expect(page.locator("figure")).toHaveCount(count);
  }
  await expect(timer).toHaveCount(0);
  await expect(page.getByText("65 / 100 points")).toBeVisible();
  await expect(page.getByText(/7 timed out/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("65 / 100 points")).toBeVisible();
  await expect(page.getByText(/7 timed out/)).toBeVisible();
  await expect(timer).toHaveCount(0);
});
