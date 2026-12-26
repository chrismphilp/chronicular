import { expect, test } from "@playwright/test";
import { activate } from "./input";
import { figures } from "../src/game/figures";
import { Rules } from "../src/game/puzzle";
import { dailyPuzzle } from "../src/game/schedule";

test("homepage figures run left to right by birth year", async ({ page }) => {
  await page.goto("/");
  const sprites = page.locator('img[src$="-standing.png"]');
  await expect(sprites).toHaveCount(Rules.Figures);

  const paths = await sprites.evaluateAll((images) =>
    images
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
      .map((image) => image.getAttribute("src")),
  );
  const chronological = figures
    .filter(({ sprites }) => paths.includes(sprites.standing))
    .sort((a, b) => a.year - b.year)
    .map(({ sprites }) => sprites.standing);

  expect(paths).toEqual(chronological);
});

test("the landing page and game share one harbour download in both themes", async ({ page, isMobile }) => {
  const downloads: string[] = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (path.startsWith("/art/harbour") || path.startsWith("/art/strait")) downloads.push(path);
  });

  await page.goto("/");
  await activate(page.getByRole("button", { name: "Switch to dark mode" }), isMobile);
  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await activate(page.getByRole("button", { name: "Switch to light mode" }), isMobile);
  await page.waitForLoadState("networkidle");
  expect(downloads).toEqual(["/art/harbour.svg"]);
});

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

  const { lineup } = await dailyPuzzle(date);
  await expect(main).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("listitem")).toHaveText([...lineup[0].facts]);
  await expect(timer).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(`Tap + or drag ${lineup[0].name} to it.`);
  const sprite = page.getByRole("region", { name: "Current figure" }).locator("button img");
  const darkFilter = await sprite.evaluate((image) => getComputedStyle(image).filter);
  await press("Switch to light mode");
  await expect(main).toHaveAttribute("data-theme", "light");
  await expect(sprite).toHaveCSS("filter", darkFilter);
  await press("Start the timeline");
  await expect(timer).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(`Was ${lineup[1].name} born before or after ${lineup[0].name}?`);
  await expect(page.getByRole("listitem")).toHaveText([...lineup[1].facts]);
});

test("rules pause the countdown and timeouts place each person just once", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  const timer = page.getByRole("timer", { name: "Time left" });
  await page.clock.fastForward(90_000);
  await expect(page.locator("figure")).toHaveCount(0);
  await expect(timer).toHaveCount(0);
  await page.getByRole("button", { name: "Start the timeline" }).press("Enter");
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
  await expect(page.locator("figure")).toHaveCount(2);
  await expect(page.getByText(/Time’s up/)).toBeVisible();
  await expect(timer).toHaveText("30s");

  for (let count = 3; count <= 7; count++) {
    await page.clock.fastForward(30_000);
    await expect(page.locator("figure")).toHaveCount(count);
  }
  await expect(timer).toHaveCount(0);
  await expect(page.getByText("70 / 100 points")).toBeVisible();
  await expect(page.getByText(/6 timed out/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("70 / 100 points")).toBeVisible();
  await expect(page.getByText(/6 timed out/)).toBeVisible();
  await expect(timer).toHaveCount(0);
});
