import { expect, test, type Page } from "@playwright/test";
import { dailyPuzzle } from "../src/game/schedule";
import { birthYear, lifespanLabel } from "../src/game/dates";
import { activate, centre } from "./input";
import { expectedPlacements } from "./puzzle";

async function play(page: Page, touch: boolean) {
  await page.goto("/");
  const date = await page.locator("time").getAttribute("datetime");

  if (!date) {
    throw new Error("Missing daily date");
  }

  await activate(page.getByRole("button", { name: "Play daily" }), touch);
  await expect(page.getByRole("heading", { name: "Figure 1 of 7" })).toBeVisible();

  return (await dailyPuzzle(date)).lineup;
}

async function dragTo(page: Page, gap: number) {
  const button = page.getByRole("region", { name: "Current figure" }).getByRole("button");
  const target = page.locator("[data-gap]").nth(gap);
  const to = await centre(target);
  const from = await centre(button);

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await expect(target).toHaveAttribute("data-active", "true");
  const label = await target.getAttribute("aria-label");

  await expect(page.locator("section p")).toHaveText(label ?? "");
  await page.mouse.up();
}

async function tryMissedGap(page: Page, index: number, touch: boolean) {
  const target = page.locator("[data-gap]").nth(index);

  await expect(target).toBeDisabled();
  const box = await target.boundingBox();

  if (!box) {
    throw new Error("Missing crossed-out gap");
  }

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  if (touch) {
    return page.touchscreen.tap(x, y);
  }

  const from = await centre(page.getByRole("region", { name: "Current figure" }).getByRole("button"));

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 6 });
  await expect(page.locator('[data-active="true"]')).toHaveCount(0);
  await page.mouse.up();
}

test("a retry counts and the final score survives going home and reloading", async ({ page, isMobile }) => {
  const cast = await play(page, isMobile);
  const sorted = cast.toSorted((a, b) => a.yearOfBirth - b.yearOfBirth);

  function choose(gap: number) {
    if (isMobile) {
      return page.locator("[data-gap]").nth(gap).tap();
    }

    return dragTo(page, gap);
  }

  const run = page.getByText(/^Run #\d+$/);

  await expect(page.getByRole("meter")).toHaveCount(0);
  await expect(run).toHaveCount(0);

  for (const { person: figure, index, gap } of expectedPlacements(cast)) {
    await expect(page.getByRole("heading", { name: figure.name })).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveText([...figure.facts]);
    await expect(page.getByText(/^Lived:/)).toHaveCount(0);

    if (index === 1) {
      await choose(1 - gap);
      await expect(page.getByRole("status")).toHaveText("−5 points");
      await tryMissedGap(page, 1 - gap, isMobile);
      await page.getByRole("button", { name: `Place ${figure.name}` }).press("Enter");
      await expect(page.locator("[data-gap]").nth(gap)).toBeFocused();
      await expect(page.locator("figure")).toHaveCount(1);
    }

    await choose(gap);
    await expect(page.locator("figure")).toHaveCount(index + 1);
  }

  await expect(page.getByText("6 on the first try · 1 miss")).toBeVisible();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await expect(run).toBeVisible();
  await expect(page.locator("figcaption strong")).toHaveText(sorted.map(birthYear));
  await expect(page.locator("[data-gap]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play again" })).toHaveCount(0);
  await activate(page.getByRole("button", { name: "Chronicular home" }), isMobile);
  await expect(run).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play daily" })).toHaveCount(0);
  await activate(page.getByRole("button", { name: "View results" }), isMobile);
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await page.reload();
  await expect(page.getByText("6 on the first try · 1 miss")).toBeVisible();
  await expect(run).toBeVisible();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await expect(page.locator("figcaption strong")).toHaveText(sorted.map(birthYear));
  await expect(page.getByRole("timer", { name: "Next puzzle in" })).toBeVisible();
  await expect(page.locator("[data-gap]")).toHaveCount(0);
  await expect(page.locator('figure[data-highlighted="true"]')).toHaveCount(0);
  const person = sorted[0];
  const button = page.getByRole("button", {
    name: `Facts about ${person.name}, ${birthYear(person)}`,
    exact: true,
  });
  const facts = page.getByRole("dialog", { name: person.name });
  const sprite = page.locator("figure label").first();

  await expect(page.getByText(/^Lived:/)).toHaveCount(0);
  await expect(sprite).toHaveCSS("-webkit-tap-highlight-color", "rgba(0, 0, 0, 0)");
  await activate(sprite, isMobile);
  await expect(facts.getByRole("listitem")).toHaveText([...person.facts]);
  const lifespan = facts.locator("p");

  await expect(lifespan).toHaveText(lifespanLabel(person));
  const fitsOneLine = await lifespan.evaluate((label) => {
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);

    return label.clientHeight <= Math.ceil(lineHeight) && label.scrollWidth <= label.clientWidth;
  });

  expect(fitsOneLine).toBe(true);
  const close = facts.getByRole("button", { name: "Close facts" });

  if (isMobile) {
    await expect(sprite).toHaveCSS("filter", "none");
    await expect(close).toHaveCSS("outline-style", "none");
  }

  await activate(close, isMobile);
  await expect(page.getByText(/^Lived:/)).toHaveCount(0);
  await button.press("Enter");
  await expect(facts).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
});

test("only the gaps already tried stay grey and disabled until placement", async ({ page, isMobile }) => {
  const cast = await play(page, isMobile);
  const gaps = page.locator("[data-gap]");
  const placements = expectedPlacements(cast);

  for (const { gap } of placements.slice(0, 4)) {
    await gaps.nth(gap).press("Enter");
  }

  const correct = placements[4].gap;
  // Try an interior gap, then one farther out on the same side of the answer.
  let [wrong, outer] = [1, 0];

  if (correct < 2) {
    [wrong, outer] = [3, 4];
  }

  async function choose(index: number) {
    if (isMobile) {
      return gaps.nth(index).tap();
    }

    return dragTo(page, index);
  }

  await choose(wrong);
  await expect(gaps.nth(wrong)).toBeDisabled();
  await expect(page.locator("[data-gap]:disabled")).toHaveCount(1);
  await choose(outer);
  await expect(gaps.nth(outer)).toBeDisabled();
  await expect(page.locator("[data-gap]:disabled")).toHaveCount(2);

  for (const index of [wrong, outer]) {
    await expect(gaps.nth(index).locator("span")).toHaveCSS("background-color", "rgb(189, 195, 201)");
  }

  await tryMissedGap(page, wrong, isMobile);
  await expect(page.getByRole("status")).toHaveText("−5 points");
  await gaps.nth(correct).press("Enter");
  await expect(page.locator("figure")).toHaveCount(5);
  await expect(page.locator("[data-gap]:disabled")).toHaveCount(0);
});

test("help, keyboard, in-memory resume and refresh", async ({ page, isMobile }) => {
  const cast = await play(page, isMobile);

  await activate(page.getByRole("button", { name: "How to play" }), isMobile);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: `Place ${cast[0].name}` }).press("Enter");
  await expect(page.getByRole("button", { name: "Start the timeline" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("figure")).toHaveCount(1);
  await activate(page.getByRole("button", { name: "Chronicular home" }), isMobile);
  await activate(page.getByRole("button", { name: "Resume game" }), isMobile);
  await expect(page.locator("figure")).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("button", { name: "Play daily" })).toBeVisible();
});

test("the placement highlight follows quick guesses and clears without pausing the next turn", async ({
  page,
  isMobile,
}) => {
  await page.clock.install();
  const cast = await play(page, isMobile);
  const highlight = page.locator('figure[data-highlighted="true"]');
  const spark = page.locator('[data-spark="true"]');

  await page.locator("[data-gap]").press("Enter");
  await expect(highlight).toContainText(cast[0].name);
  await expect(highlight.locator("div:has(img)")).toHaveCSS("filter", /drop-shadow/);
  const year = highlight.locator("strong");

  await expect(year).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(year).toHaveCSS("box-shadow", "none");
  await expect(year).toHaveCSS("animation-name", "none");
  await expect(spark).toHaveCount(1);
  const gap = Number(cast[1].yearOfBirth > cast[0].yearOfBirth);

  await page.locator("[data-gap]").nth(gap).press("Enter");
  await expect(highlight).toContainText(cast[1].name);
  await expect(spark).toHaveCount(1);
  await page.clock.fastForward(1250);
  await expect(highlight).toHaveCount(0);
  await expect(spark).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveText("29s");
});
