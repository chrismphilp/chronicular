import { expect, test } from "@playwright/test";
import { activate } from "./input";
import { emptyCounts, emptyGapCounts } from "../src/scores/distribution";
import type { Submission } from "../src/game/score";
import { runNumber, type Puzzle } from "../src/game/puzzle";
import { seedCompletion } from "./savedGame";

test("all six first-guess profiles share one score response at a million players", async ({
  page,
  request,
}) => {
  const { date, lineup: cast }: Puzzle = await (await request.get("/api/puzzle")).json();

  await seedCompletion(page, { date, guesses: 7, timeouts: 0 });
  const players = 1_000_000;
  const counts = emptyCounts();

  counts[counts.length - 1] = players;
  const gapCounts = emptyGapCounts();

  for (const row of gapCounts) {
    row.fill(Math.floor(players / row.length));
    row[0] += players % row.length;
  }

  let requests = 0;

  await page.route("**/scores", (route) => {
    requests++;

    return route.fulfill({
      json: { date, counts, gapCounts },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("slider", { name: "Daily score distribution" })).toBeVisible();

  for (const person of cast.slice(1)) {
    await page.getByRole("button", { name: `Facts about ${person.name},` }).press("Enter");
    await expect(page.getByRole("region", { name: "First guesses" })).toContainText("1,000,000 players");
    await page.keyboard.press("Escape");
  }

  expect(requests).toBe(1);
});

test("a slow score service and a missing image cannot hide a saved result", async ({ page, request }) => {
  const { date, lineup: cast }: Puzzle = await (await request.get("/api/puzzle")).json();

  await seedCompletion(page, { date, guesses: 9, timeouts: 0 });
  await page.route(cast[0].sprites.standing, (route) => route.abort());
  const scores = Promise.withResolvers<void>();

  await page.route("**/scores", async (route) => {
    await scores.promise;
    await route.abort();
  });

  try {
    await page.goto("/");
    await expect(page.getByText("90 / 100 points")).toBeVisible();
    await expect(page.locator("figcaption").first()).toBeVisible();
    await expect(page.getByText("Loading today’s scores…")).toBeVisible();
  } finally {
    scores.resolve();
  }

  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
});

test("offline results survive retry and reload without changing the daily receipt", async ({
  page,
  request,
  isMobile,
}) => {
  const { date } = await (await request.get("/api/puzzle")).json();
  const attempts: Submission[] = [];
  const counts = emptyCounts();

  counts[18] = 4;
  counts[19] = 2;

  await page.route("**/scores", async (route) => {
    attempts.push(route.request().postDataJSON());

    if (attempts.length === 1) {
      return route.abort();
    }

    await route.fulfill({ json: { date, counts }, headers: { "Access-Control-Allow-Origin": "*" } });
  });

  await page.goto("/");
  expect(attempts).toHaveLength(0);
  // Seed the next document only. The landing page may still be hydrating.
  await page.addInitScript((date) => {
    const key = "chronicular:completion:v1";

    if (localStorage.getItem(key)) {
      return;
    }

    localStorage.setItem(key, JSON.stringify({ date, guesses: 9, timeouts: 0 }));
  }, date);
  await page.reload();

  await expect(page.getByText("90 / 100 points")).toBeVisible();
  await expect(page.getByRole("timer", { name: "Next puzzle in" })).toBeVisible();
  const run = `Run #${runNumber(date)}`;

  await expect(page.getByText(run, { exact: true })).toBeVisible();
  await activate(page.getByRole("button", { name: "Retry" }), isMobile);
  const chart = page.getByRole("slider", { name: "Daily score distribution" });

  await expect(chart).toHaveAccessibleDescription(run);
  await expect(chart).toHaveAttribute("aria-valuetext", "90 points · 4 scores");
  await expect(page.getByText("Joint #3 of 6 today")).toBeVisible();
  await chart.press("ArrowRight");
  await expect(chart).toHaveAttribute("aria-valuetext", "95 points · 2 scores");
  await expect(page.getByText(run, { exact: true })).toBeVisible();
  await expect(page.getByText("90 / 100 points")).toBeVisible();

  await page.reload();
  await expect(chart).toHaveValue("90");
  expect(attempts).toHaveLength(3);
  expect(attempts[0].submissionId).toBeTruthy();
  expect(attempts[1]).toEqual(attempts[0]);
  expect(attempts[2]).toEqual(attempts[0]);
});

test("a zero score can inspect the first and last bars without changing the result", async ({
  page,
  request,
  isMobile,
}) => {
  const { date } = await (await request.get("/api/puzzle")).json();

  await page.addInitScript((date) => {
    localStorage.setItem("chronicular:completion:v1", JSON.stringify({ date, guesses: 27, timeouts: 0 }));
  }, date);
  const counts = emptyCounts();

  counts[0] = 1;
  await page.route("**/scores", (route) =>
    route.fulfill({
      json: { date, counts },
      headers: { "Access-Control-Allow-Origin": "*" },
    })
  );

  await page.goto("/");
  const chart = page.getByRole("slider", { name: "Daily score distribution" });

  await expect(chart).toHaveValue("0");
  await expect(page.getByText("First to finish today!")).toBeVisible();
  const box = await chart.boundingBox();

  if (!box) {
    throw new Error("Chart not visible");
  }

  const figureTops = await page
    .locator("figure img, figcaption")
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));

  expect(figureTops.length).toBeGreaterThan(0);
  expect(box.y + box.height).toBeLessThan(Math.min(...figureTops));

  for (const x of [box.x + 3, box.x + box.width - 3]) {
    const y = box.y + box.height / 2;

    if (isMobile) {
      await page.touchscreen.tap(x, y);
    } else {
      await page.mouse.move(x, y);
    }

    if (x < box.x + 5) {
      await expect(page.getByText("0 points · 1 score")).toBeVisible();
    }
  }

  await expect(page.getByText("100 points · 0 scores")).toBeVisible();
  await expect(page.getByText("0 / 100 points")).toBeVisible();
});
