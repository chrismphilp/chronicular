import { expect, test } from "@playwright/test";
import calendar from "../src/data/collection.json" with { type: "json" };
import { StorageKey } from "../src/storageKey";
import { figures } from "../src/game/figures";
import { portraitLabel } from "../src/collection/portraits";
import { dailyPuzzle } from "../src/game/schedule";
import { seedCollection } from "./savedGame";
import { activate, openPanel } from "./input";

test("the annual index and past line-ups expose only labels for released portraits", async ({ request }) => {
  const today: string = (await (await request.get("/api/puzzle")).json()).date;
  const year = today.slice(0, 4);
  const labels = figures.map(portraitLabel);
  const expected = new Map<string, readonly (string | undefined)[]>(labels.map((entry) => [entry[0], entry]));

  for (const [date, cast] of Object.entries(calendar.days)) {
    if (date < today && date.startsWith(year)) {
      for (const entry of cast) {
        expected.set(entry[0], entry);
      }
    }
  }

  const index = await request.get(`/api/collection/index?year=${year}&asOf=2999-01-01`);

  expect(await index.json()).toEqual([...expected.values()]);

  for (const invalid of ["2999", "202", "abcd"]) {
    expect((await request.get(`/api/collection/index?year=${invalid}`)).status()).toBe(404);
  }

  const yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  const { lineup: cast } = await dailyPuzzle(yesterday);
  const path = `/api/collection?date=${yesterday}`;

  expect(await (await request.get(path)).json()).toEqual({
    date: yesterday,
    lineup: cast.map(portraitLabel),
  });
  expect(await (await request.get(`${path}&id=${cast[0].id}`)).json()).toEqual(cast[0]);
  expect((await request.get(`${path}&id=unknown`)).status()).toBe(404);

  const url = "/api/collection?date=2026-12-27&id=joan";
  const oldLink = await request.get(url);
  const openTab = await request.get(`${url}&v=2`);

  expect(await oldLink.json()).toMatchObject({ id: "joan-of-arc", name: "Joan of Arc" });
  expect(await openTab.json()).toMatchObject({ id: "joan", name: "Joan of Arc" });
  expect((await request.get(`/api/collection?date=${today}&id=${cast[0].id}`)).status()).toBe(404);
});

test("a compact save loads names on open and retries just the selected profile", async ({
  page,
  context,
  isMobile,
}) => {
  const { date, lineup: cast } = await dailyPuzzle("2026-12-26");
  const person = cast[0];
  const day = { ids: cast.map(({ id }) => id), stars: cast.map((_, i) => i === 0) };

  await seedCollection(page, { [date]: day });
  const requests: string[] = [];
  const gestures: string[] = [];

  page.on("request", (request) => {
    const { pathname, searchParams } = new URL(request.url());

    if (pathname === "/api/collection/index") {
      requests.push(searchParams.get("year")!);
    }

    if (pathname === "/api/collection") {
      requests.push(searchParams.get("id")!);
    }

    if (pathname.endsWith("-placement.webp")) {
      gestures.push(pathname);
    }
  });
  await page.goto("/");
  expect(requests).toEqual([]);
  await openPanel(page, "Collection");
  const portrait = page.getByRole("button", { name: person.name });

  await expect(portrait).toHaveAccessibleDescription(/Gold star/);
  expect(requests).toEqual(["2026"]);
  expect(gestures).toEqual([]);
  await context.setOffline(true);
  await portrait.press("Enter");
  const profile = page.getByRole("dialog", { name: person.name });

  await expect(profile.getByRole("status")).toContainText("Profile unavailable");
  await context.setOffline(false);
  await activate(profile.getByRole("button", { name: "Retry" }), isMobile);
  await expect(profile.getByRole("listitem")).toHaveText([...person.facts]);
  await expect(profile.locator("[data-placement]")).toHaveCount(1);
  expect(requests).toEqual(["2026", person.id, person.id]);
  expect([...new Set(gestures)]).toEqual([person.sprites.placement]);
  await page.keyboard.press("Escape");
  await expect(portrait).toBeFocused();
});

test("past puzzles restore in small batches and retry only failed days", async ({ page, isMobile }) => {
  const dates = Array.from({ length: 9 }, (_, i) => `2025-01-0${i + 1}`);

  await page.addInitScript(
    ({ key, dates }) => {
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(dates.map((date) => [date, 100]))));
    },
    { key: StorageKey.History, dates }
  );
  const requests: string[] = [];
  const gate = Promise.withResolvers<void>();

  await page.route("**/api/collection?*", async (route) => {
    const date = new URL(route.request().url()).searchParams.get("date")!;

    requests.push(date);
    await gate.promise;

    if (date === dates[1] && requests.filter((day) => day === date).length === 1) {
      return route.abort();
    }

    return route.continue();
  });
  await page.goto("/");
  await openPanel(page, "Collection");
  await expect.poll(() => requests.length).toBe(4);
  gate.resolve();
  const dialog = page.getByRole("dialog", { name: "Collection" });

  await activate(dialog.getByRole("button", { name: "Retry" }), isMobile);
  await expect(dialog.getByRole("status")).toHaveCount(0);
  expect(requests.slice(0, dates.length).sort()).toEqual(dates);
  expect(requests.slice(dates.length)).toEqual([dates[1]]);
  await expect(dialog.locator("li button img").first()).toBeVisible();
});

test("older scores unlock known figures, preserve earned stars and never request future days", async ({
  page,
  request,
}) => {
  const { date } = await (await request.get("/api/puzzle")).json();
  const prior = new Date(date);

  prior.setUTCDate(prior.getUTCDate() - 1);
  const yesterday = prior.toISOString().slice(0, 10);

  prior.setUTCDate(prior.getUTCDate() - 1);
  const older = prior.toISOString().slice(0, 10);
  const previous = await dailyPuzzle(yesterday);
  const other = await dailyPuzzle(older);
  const expected = new Map([...previous.lineup, ...other.lineup].map((person) => [person.id, person.name]));
  const earned = new Set(previous.lineup.filter((_, i) => i !== 1).map(({ id }) => id));

  await page.addInitScript(
    ({ keys, older, yesterday }) => {
      const turns = Array.from({ length: 7 }, () => ({ guesses: 1, timedOut: false }));

      turns[1].guesses++;
      localStorage.setItem(
        keys.Completion,
        JSON.stringify({ date: yesterday, guesses: 8, timeouts: 0, turns })
      );
      localStorage.setItem(keys.History, JSON.stringify({ [older]: 85, "2999-01-01": 100 }));
    },
    { keys: StorageKey, older, yesterday }
  );
  const requests: string[] = [];

  page.on("request", (r) => {
    const url = new URL(r.url());

    if (url.pathname === "/api/collection") {
      requests.push(url.searchParams.get("date")!);
    }
  });
  await page.goto("/");

  for (let i = 0; i < 2; i++) {
    if (i) {
      await page.reload();
    }

    await openPanel(page, "Collection");
    const dialog = page.getByRole("dialog", { name: "Collection" });
    const sorted = [...expected.values()].sort((a, b) => a.localeCompare(b, "en-GB"));

    await expect(dialog.locator("li button").first()).toHaveText(sorted[0]);
    await expect(dialog).toContainText(`${earned.size} on first try`);
    await expect(dialog).toContainText(`${sorted.length} /`);
    const list = dialog.getByRole("list");
    const top = await list.getByRole("button").allTextContents();

    await list.getByRole("button").first().press("End");
    await expect(dialog.locator("li button").last()).toHaveText(sorted.at(-1)!);
    const bottom = await list.getByRole("button").allTextContents();

    expect([...new Set([...top, ...bottom])]).toEqual(sorted);
    expect(requests.sort()).toEqual([older, yesterday]);
  }

  for (const day of [date, "2999-01-01", "2000-02-31"]) {
    expect((await request.get(`/api/collection?date=${day}`)).status()).toBe(404);
  }
});

test("short IDs and permanent IDs merge across days without losing stars, positions or profiles", async ({
  page,
}) => {
  const christmasEve = await dailyPuzzle("2026-12-24");
  const boxingDay = await dailyPuzzle("2026-12-26");
  const originalIds = ["churchill", "ford", "hitler", "tesla", "nightingale", "pasteur", "gandhi"];
  const stars = [true, false, true, false, false, false, true];
  const second = { ids: boxingDay.lineup.map(({ id }) => id), stars: boxingDay.lineup.map(() => false) };

  await seedCollection(page, {
    [christmasEve.date]: { ids: originalIds, stars },
    [boxingDay.date]: second,
  });

  await page.goto("/");
  await openPanel(page, "Collection");

  const churchill = page.getByRole("button", { name: "Winston Churchill" });

  await expect(churchill).toHaveCount(1);
  await expect(churchill).toHaveAccessibleDescription(/Gold star/);
  await expect(churchill.locator("img")).toHaveAttribute("src", "/art/figures/churchill-standing.png");

  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), StorageKey.Collection);

  expect(saved.days).toEqual({
    [christmasEve.date]: { ids: christmasEve.lineup.map(({ id }) => id), stars },
    [boxingDay.date]: second,
  });

  await page.reload();
  await openPanel(page, "Collection");
  await expect(churchill).toHaveAccessibleDescription(/Gold star/);
  await churchill.press("Enter");
  await expect(page.getByRole("dialog", { name: "Winston Churchill" })).toBeVisible();
});
