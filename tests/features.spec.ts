import { expect, test } from "@playwright/test";
import { activate, openPanel } from "./input";
import { figures } from "../src/game/figures";
import { Rules } from "../src/game/puzzle";
import { dailyPuzzle } from "../src/game/schedule";
import { loadOvertimeRound } from "./overtime";
import { emptyCounts } from "../src/scores/distribution";
import { StorageKey } from "../src/game/completion";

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
    .sort((a, b) => a.yearOfBirth - b.yearOfBirth)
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
  await page.reload();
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

test("sound is opt-in, remembered, and only plays for new feedback", async ({ page, isMobile }) => {
  const requests: string[] = [];
  const played: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/sounds/")) requests.push(request.url());
  });
  page.on("console", (message) => {
    if (message.text().startsWith("/sounds/")) played.push(message.text());
  });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      console.debug(new URL(this.src).pathname);
      return play.call(this);
    };
  });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  const toggle = page.getByRole("button", { name: "Sound effects" });
  await activate(menu, isMobile);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(requests).toEqual([]);
  await activate(toggle, isMobile);
  await page.reload();
  await activate(menu, isMobile);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  const date = await page.locator("time").getAttribute("datetime");
  if (!date) throw new Error("Missing daily date");
  const { lineup } = await dailyPuzzle(date);
  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  const gaps = page.locator("[data-gap]");
  await gaps.press("Enter");
  const gap = Number(lineup[1].yearOfBirth > lineup[0].yearOfBirth);
  await gaps.nth(1 - gap).press("Enter");
  await expect.poll(() => played).toEqual(["/sounds/place.wav", "/sounds/miss.wav"]);
  await activate(toggle, isMobile);
  await gaps.nth(gap).press("Enter");
  await activate(toggle, isMobile);
  for (const [index, person] of lineup.entries()) {
    if (index < 2) continue;
    const position = lineup.slice(0, index).filter((other) => other.yearOfBirth < person.yearOfBirth).length;
    await gaps.nth(position).press("Enter");
  }
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await expect(page.locator("[data-perfect]")).toHaveAttribute("data-perfect", "false");
  await page.reload();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  expect(played).toEqual([
    "/sounds/place.wav", "/sounds/miss.wav",
    ...Array(4).fill("/sounds/place.wav"), "/sounds/finish.wav",
  ]);
});

test("overtime waits for a manual placement, including the last figure", async ({ page, isMobile }) => {
  const { date, lineup } = await loadOvertimeRound(page);
  const counts = emptyCounts();
  counts[17] = 1;
  const sent: unknown[] = [];
  await page.route("**/scores", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ json: { date, counts }, headers: { "Access-Control-Allow-Origin": "*" } });
  });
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
  await page.getByText("More rules").click();
  await expect(page.getByRole("dialog")).toContainText("Keep trying without a timer");
  await page.clock.fastForward(36_000);
  await page.keyboard.press("Escape");
  await expect(timer).toHaveAttribute("data-paused", "false");
  await expect(timer).toHaveText("18s");
  await page.clock.fastForward(18_000);
  await expect(timer).toHaveText("OVERTIME");
  await expect(page.getByText(/Time’s up! −5 points/)).toBeInViewport({ ratio: 1 });
  await page.clock.fastForward(180_000);
  await expect(page.locator("figure")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: lineup[1].name })).toBeVisible();
  const gaps = page.locator("[data-gap]");
  await activate(gaps.nth(1), isMobile);
  await expect(gaps.nth(1)).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("−5 points");
  await page.getByRole("button", { name: "Chronicular home" }).press("Enter");
  await page.getByRole("button", { name: "Resume game" }).press("Enter");
  await expect(timer).toHaveText("OVERTIME");
  await expect(gaps.nth(1)).toBeDisabled();
  await activate(gaps.first(), isMobile);
  await expect(timer).toHaveText("30s");

  for (let i = 2; i < lineup.length; i++) {
    const person = lineup[i];
    await expect(page.getByRole("heading", { name: person.name })).toBeVisible();
    if (i === lineup.length - 1) {
      await page.clock.fastForward(90_000);
      await expect(timer).toHaveText("OVERTIME");
      await expect(page.locator("figure")).toHaveCount(6);
      expect(sent).toHaveLength(0);
      expect(await page.evaluate(key => localStorage.getItem(key), StorageKey.Completion)).toBeNull();
    }
    const gap = lineup.slice(0, i).filter((other) => other.yearOfBirth < person.yearOfBirth).length;
    await gaps.nth(gap).press("Enter");
  }
  await expect(timer).toHaveCount(0);
  await expect(page.getByText("85 / 100 points")).toBeVisible();
  await expect(page.getByText("5 on the first try · 1 miss · 2 in overtime")).toBeVisible();
  await expect(page.getByRole("main")).toHaveAttribute("data-celebrating", "true");
  await expect(page.getByRole("slider")).toHaveValue("85");
  expect(sent).toEqual([expect.objectContaining({ date, guesses: 10, timeouts: 0 })]);
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), StorageKey.Completion);
  expect(saved).toMatchObject({ date, guesses: 8, timeouts: 0, overtimes: 2 });
  expect(saved.turns[1]).toEqual({ guesses: 2, firstGap: 1, timedOut: false, overtime: true });
  const lastGap = lineup.filter((other) => other.yearOfBirth < lineup[6].yearOfBirth).length;
  expect(saved.turns[6]).toEqual({ guesses: 1, firstGap: lastGap, timedOut: false, overtime: true });
  await openPanel(page, "Collection");
  const album = page.getByRole("dialog", { name: "Collection" });
  await expect(album.locator("li button svg")).toHaveCount(5);
  await expect(album.getByRole("button", { name: lineup[6].name })).not.toHaveAccessibleDescription(/Gold star/);
});
