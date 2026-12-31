import { expect, test, type Locator, type Page } from "@playwright/test";
import { londonDay, nextMidnight } from "../src/game/london";
import { dailyPuzzle } from "../src/game/schedule";
import { emptyCounts } from "../src/scores/distribution";
import { activate } from "./input";
import { expectedPlacements } from "./puzzle";

// Load the chosen cast through the normal midnight rollover on any test date.
async function prepareRound(page: Page, sourceDay = "2026-12-27") {
  const { date } = await (await page.request.get("/api/puzzle")).json();
  const midnight = nextMidnight(date);
  const { lineup: cast } = await dailyPuzzle(sourceDay);
  const puzzle = { date: londonDay(new Date(midnight)), lineup: cast };

  await page.clock.install({ time: new Date(midnight - 60_000) });
  await page.route("**/api/puzzle", (route) => route.fulfill({ json: puzzle }));
  await page.route("**/scores", (route) =>
    route.fulfill({
      json: { date: puzzle.date, counts: emptyCounts().fill(1) },
      headers: { "Access-Control-Allow-Origin": "*" },
    })
  );

  const strips = new Set<string>();

  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;

    if (path.endsWith("-placement.webp")) {
      strips.add(path);
    }
  });
  await page.goto("/");
  await page.clock.fastForward(61_000);
  await expect(page.locator("time")).toHaveAttribute("datetime", puzzle.date);
  expect(strips.size).toBe(0);
  await page.getByRole("button", { name: "Play daily" }).press("Enter");

  return { cast, strips };
}

async function expectFinalPose(container: Locator) {
  const strip = container.locator('[data-placement="hold"] > span');

  await expect(strip).toBeVisible();
  await expect(strip).toHaveCSS("animation-name", "none");
  const remaining = await strip.evaluate((element) => {
    const style = getComputedStyle(element);
    const frames = Number(style.getPropertyValue("--frames"));
    const shift = new DOMMatrixReadOnly(style.transform).m41;

    return (element.getBoundingClientRect().width * (frames - 1)) / frames + shift;
  });

  expect(Math.abs(remaining)).toBeLessThan(1);
}

test("each correct placement plays once and holds through the results screen", async ({ page }) => {
  const { cast, strips } = await prepareRound(page);
  const playing = page.locator('figure [data-placement="play"]');
  const held = page.locator('figure [data-placement="hold"]');
  const gaps = page.locator("[data-gap]");

  for (const { person, index, gap } of expectedPlacements(cast)) {
    await expect
      .poll(() => [...strips])
      .toEqual(cast.slice(0, index + 1).map((p) => p.sprites.placement));
    await expect(playing).toHaveCount(0);
    await expect(held).toHaveCount(index);

    if (index === 1) {
      await gaps.nth(1 - gap).press("Enter");
      await expect(page.getByRole("status")).toHaveText("−5 points");
      await expect(playing).toHaveCount(0);
      await expect(held).toHaveCount(1);
    }

    await gaps.nth(gap).press("Enter");
    const placed = page.locator("figure").filter({ hasText: person.name });

    await expect(placed.locator("[data-placement] > span")).toHaveCSS("animation-name", /play$/);
    await expect(playing).toHaveCount(1);
    await expect(placed.locator("img")).toBeHidden();
    await page.clock.fastForward(1250);
    await expectFinalPose(placed);
    await expect(held).toHaveCount(index + 1);
    await expect(placed).toHaveAttribute("data-highlighted", "false");
  }

  await page.getByRole("button", { name: "Chronicular home" }).press("Enter");
  await page.getByRole("button", { name: "View results" }).press("Enter");
  await expect(held).toHaveCount(7);
  await expect(playing).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await expect(page.locator("figure [data-placement]")).toHaveCount(0);
});

test("opening facts replays only that sprite once, including on restored results", async ({
  page,
  isMobile,
}) => {
  const { cast, strips } = await prepareRound(page);

  for (const { gap } of expectedPlacements(cast)) {
    await page.locator("[data-gap]").nth(gap).press("Enter");
  }

  await page.clock.fastForward(1250);
  const held = page.locator('figure [data-placement="hold"]');

  await expect(held).toHaveCount(7);

  const person = cast[0];
  const figure = page.locator("figure").filter({ hasText: person.name });
  const dialog = page.getByRole("dialog", { name: person.name });
  const frames = dialog.locator("[data-placement] > span");

  await activate(figure.locator("label"), isMobile);
  await expect(frames).toHaveCSS("animation-name", /play$/);
  await expect(frames).toHaveCSS("animation-iteration-count", "1");
  await expect(held).toHaveCount(7);
  await expectFinalPose(dialog);
  await expect(dialog.locator('img[src$="-standing.png"]')).toBeHidden();
  await expect(dialog.locator("[data-placement] img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expectFinalPose(figure);

  strips.clear();
  await page.reload();
  await expect(page.getByText("100 / 100 points")).toBeVisible();
  expect(strips.size).toBe(0);
  await figure.locator("button").press("Enter");
  await expect(frames).toBeVisible();
  expect([...strips]).toEqual([person.sprites.placement]);
  await page.keyboard.press("Escape");
  await activate(figure.locator("label"), isMobile);
  await expect(frames).toHaveCSS("animation-name", /play$/);
  await expectFinalPose(dialog);
  await expect(page.locator("figure [data-placement]")).toHaveCount(0);
});

test("overtime keeps the earlier pose and waits for a correct placement", async ({ page }) => {
  const { cast } = await prepareRound(page);

  await page.locator("[data-gap]").press("Enter");
  await page.clock.fastForward(30_001);
  const figures = page.locator("figure");

  await expect(page.getByRole("timer")).toHaveAttribute("data-overtime", "true");
  await expect(figures).toHaveCount(1);
  await expectFinalPose(figures.filter({ hasText: cast[0].name }));
  await expect(page.locator('[data-placement="play"]')).toHaveCount(0);
  const gap = Number(cast[0].yearOfBirth < cast[1].yearOfBirth);

  await page.locator("[data-gap]").nth(gap).press("Enter");
  const second = figures.filter({ hasText: cast[1].name });

  await expect(second.locator('[data-placement="play"]')).toBeVisible();
  await expectFinalPose(second);
});

for (const day of [
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-28",
  "2026-12-29",
  "2026-12-30",
  "2026-12-31",
  "2027-01-02",
  "2027-01-03",
  "2027-01-04",
  "2027-01-05",
]) {
  test(`${day} keeps each figure's pose when inserted out of order`, async ({ page }) => {
    const { cast } = await prepareRound(page, day);

    for (const { person, gap } of expectedPlacements(cast)) {
      await page.locator("[data-gap]").nth(gap).press("Enter");
      const figure = page.locator("figure").filter({ hasText: person.name });

      if (!person.sprites.placement) {
        await expect(figure.locator("img")).toHaveAttribute("src", person.sprites.standing);
        await expect(figure.locator("img")).toBeVisible();
        await expect(figure.locator("[data-placement]")).toHaveCount(0);

        continue;
      }

      const strip = figure.locator('[data-placement="play"] > span');
      const placement = new URL(person.sprites.placement, page.url());

      await expect(strip).toHaveCSS("background-image", `url("${placement}")`);
      await strip.evaluate((element) => element.getAnimations().forEach((animation) => animation.finish()));
      await expectFinalPose(figure);
    }

    const animated = cast.filter(({ sprites }) => sprites.placement);

    await expect(page.locator('figure [data-placement="hold"]')).toHaveCount(animated.length);
  });
}

test("the three Renaissance captions stay separate on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { cast } = await prepareRound(page, "2027-01-03");

  for (const { gap } of expectedPlacements(cast.slice(0, 3))) {
    await page.locator("[data-gap]").nth(gap).press("Enter");
  }

  const names = page.locator("figcaption > span");

  await expect(names).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const [first, middle, last] = await names.evaluateAll((labels) =>
    labels.map((label) => {
      const { left, right } = label.getBoundingClientRect();

      return { left, right };
    })
  );

  expect(first.right).toBeLessThan(middle.left);
  expect(middle.right).toBeLessThan(last.left);
});

test("reduced motion skips the downloads and retains the standing sprite", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { strips } = await prepareRound(page);

  await page.locator("[data-gap]").press("Enter");
  await expect(page.locator('figure[data-highlighted="true"] img')).toBeVisible();
  await page.clock.fastForward(1250);
  await expect(page.locator("[data-placement]")).toHaveCount(0);
  expect(strips.size).toBe(0);
});

test("missing frames leave the standing sprite visible on the timeline and in its profile", async ({
  page,
  isMobile,
}) => {
  await page.route("**/joan-placement.webp", (route) => route.abort());
  const { cast } = await prepareRound(page);
  const joan = page.locator("figure").filter({ hasText: "Joan of Arc" });

  for (const { gap } of expectedPlacements(cast)) {
    await page.locator("[data-gap]").nth(gap).press("Enter");
    await expect(joan.locator("img")).toBeVisible();
    await expect(joan.locator("[data-placement]")).toHaveCount(0);
  }

  await activate(joan.locator("label"), isMobile);
  const dialog = page.getByRole("dialog", { name: "Joan of Arc" });

  await expect(dialog.locator("img")).toBeVisible();
  await expect(dialog.locator("[data-placement]")).toHaveCount(0);
});
