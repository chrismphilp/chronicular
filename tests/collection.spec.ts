import { expect, test } from "@playwright/test";
import calendar from "../src/data/collection.json" with { type: "json" };
import { StorageKey } from "../src/game/completion";
import { lifespanLabel } from "../src/game/dates";
import { figures } from "../src/game/figures";
import { portraitLabel } from "../src/game/portraits";
import { dailyPuzzle } from "../src/game/schedule";
import { Rules, type Puzzle } from "../src/game/puzzle";
import { emptyCounts, emptyGapCounts } from "../src/scores/distribution";
import { activate } from "./input";

function answers({ lineup }: Puzzle) {
  return lineup.map((person, i) => lineup.slice(0, i).filter((other) => other.year < person.year).length);
}

test("a full collection loads only nearby portraits and fetches gestures on demand", async ({ page, isMobile }) => {
  // Keep this old-format save small even after years of daily additions.
  const puzzles = await Promise.all(Array.from({ length: 7 }, (_, i) => dailyPuzzle(`2026-12-${24 + i}`)));
  const catalogue = [...figures, ...puzzles.flatMap(({ lineup }) => lineup)];
  const people = structuredClone(Object.fromEntries(catalogue.map((person) => [person.id, person])));
  // Isolate cold portrait requests from the title and daily puzzle preloads.
  for (const person of Object.values(people)) {
    person.sprites.standing += "?portrait";
  }
  const ids = Object.keys(people);
  const days: Record<string, { ids: string[]; stars: boolean[] }> = {};
  for (let i = 0; i < ids.length; i += Rules.Figures) {
    const date = new Date(Date.UTC(2025, 0, 1 + i / Rules.Figures)).toISOString().slice(0, 10);
    const group = Array.from({ length: Rules.Figures }, (_, j) => ids[(i + j) % ids.length]);
    days[date] = { ids: group, stars: Array(Rules.Figures).fill(true) };
  }
  await page.addInitScript(({ key, people, days }) => {
    localStorage.setItem(key, JSON.stringify({ people, days }));
  }, { key: StorageKey.Collection, people, days });
  const portraits: string[] = [];
  const profiles: string[] = [];
  const gestures: string[] = [];
  await page.route("**/api/collection?*id=*", (route) => {
    const id = new URL(route.request().url()).searchParams.get("id")!;
    profiles.push(id);
    return route.fulfill({ json: people[id] });
  });
  page.on("request", (request) => {
    const { pathname, search } = new URL(request.url());
    if (search === "?portrait") portraits.push(pathname);
    if (pathname.endsWith("-placement.webp")) gestures.push(pathname);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(portraits).toEqual([]);
  await activate(page.getByRole("button", { name: "Collection" }), isMobile);
  const grid = page.getByRole("list", { name: "Portraits in alphabetical order" });
  const cards = grid.getByRole("button");
  await expect(grid.locator("[aria-posinset='1']")).toHaveAttribute("aria-setsize", String(ids.length));
  expect(await cards.count()).toBeLessThan(ids.length);
  const first = grid.locator('[data-index="0"] img');
  const last = grid.locator(`[data-index="${ids.length - 1}"] img`);
  await expect.poll(() => first.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const { visible, nearby } = await grid.evaluate((list) => {
    const bottom = list.getBoundingClientRect().bottom;
    const slots = Array.from(list.querySelectorAll("li"), (slot) => slot.getBoundingClientRect());
    return {
      visible: slots.filter((slot) => slot.top < bottom).length,
      nearby: slots.filter((slot) => slot.top < bottom + 64).length,
    };
  });
  await expect.poll(() => portraits.length).toBeGreaterThanOrEqual(visible);
  const initial = portraits.length;
  expect(initial).toBeLessThanOrEqual(nearby);
  await expect(grid.locator("img")).toHaveCount(nearby);
  await expect(last).toHaveCount(0);
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), StorageKey.Collection);
  expect(stored).toEqual({ days });

  await cards.first().press("End");
  await expect.poll(() => last.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(portraits.length).toBeGreaterThan(initial);
  await expect(first).toHaveCount(0);
  expect(profiles).toEqual([]);
  expect(gestures).toEqual([]);
  const lastId = await cards.last().locator("[data-portrait]").getAttribute("data-portrait");
  await activate(cards.last(), isMobile);
  // Chromium reports both measuring the strip and painting it from cache.
  await expect.poll(() => [...new Set(gestures)]).toEqual([people[lastId!].sprites.placement]);
  expect(profiles).toEqual([lastId]);
  await expect(page.getByRole("dialog", { name: people[lastId!].name }).locator("p")).toHaveText(lifespanLabel(people[lastId!]));
  await page.keyboard.press("Escape");
  await grid.evaluate((list) => { list.scrollTop = 0; });
  await expect(first).toBeInViewport();
  await expect(last).toHaveCount(0);
  expect(new Set(portraits).size).toBeLessThan(ids.length);

  const search = page.getByRole("searchbox", { name: "Search collection" });
  await search.fill("JOSEPHINE");
  await expect(cards).toHaveText(["Empress Joséphine"]);
  await search.fill("this name is absent");
  await expect(page.getByRole("status")).toContainText("No collected portraits");
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await activate(page.getByRole("button", { name: "M", exact: true }), isMobile);
  await expect(grid).toContainText("Marcus Garvey");
  expect((await cards.allTextContents()).every((name) => name.startsWith("M"))).toBe(true);
  await activate(page.getByRole("button", { name: "All", exact: true }), isMobile);
  await expect(grid.locator("li").first()).toHaveAttribute("aria-setsize", String(ids.length));
  await cards.first().press("End");
  await expect(cards.last()).toBeFocused();
  await expect(last).toBeInViewport();
  await cards.last().press("Home");
  await expect(first).toBeInViewport();
  await expect(cards.first()).toBeFocused();
});

test("the annual index and past lineups expose only labels for released portraits", async ({ request }) => {
  const today: string = (await (await request.get("/api/puzzle")).json()).date;
  const year = today.slice(0, 4);
  const labels = figures.map(portraitLabel);
  const expected = new Map<string, readonly (string | undefined)[]>(labels.map((entry) => [entry[0], entry]));
  for (const [date, lineup] of Object.entries(calendar.days)) {
    if (date < today && date.startsWith(year)) {
      for (const entry of lineup) expected.set(entry[0], entry);
    }
  }
  const index = await request.get(`/api/collection/index?year=${year}&asOf=2999-01-01`);
  expect(await index.json()).toEqual([...expected.values()]);
  for (const invalid of ["2999", "202", "abcd"]) {
    expect((await request.get(`/api/collection/index?year=${invalid}`)).status()).toBe(404);
  }
  const yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  const { lineup } = await dailyPuzzle(yesterday);
  const path = `/api/collection?date=${yesterday}`;
  expect(await (await request.get(path)).json()).toEqual({ date: yesterday, lineup: lineup.map(portraitLabel) });
  expect(await (await request.get(`${path}&id=${lineup[0].id}`)).json()).toEqual(lineup[0]);
  expect((await request.get(`${path}&id=unknown`)).status()).toBe(404);
  expect((await request.get(`/api/collection?date=${today}&id=${lineup[0].id}`)).status()).toBe(404);
});

test("a compact save loads names on open and retries just the selected profile", async ({ page, context }) => {
  const { date, lineup } = await dailyPuzzle("2026-12-26");
  const person = lineup[0];
  const day = { ids: lineup.map(({ id }) => id), stars: lineup.map((_, i) => i === 0) };
  await page.addInitScript(({ key, date, day }) => {
    localStorage.setItem(key, JSON.stringify({ days: { [date]: day } }));
  }, { key: StorageKey.Collection, date, day });
  const requests: string[] = [];
  const gestures: string[] = [];
  page.on("request", (request) => {
    const { pathname, searchParams } = new URL(request.url());
    if (pathname === "/api/collection/index") requests.push(searchParams.get("year")!);
    if (pathname === "/api/collection") requests.push(searchParams.get("id")!);
    if (pathname.endsWith("-placement.webp")) gestures.push(pathname);
  });
  await page.goto("/");
  expect(requests).toEqual([]);
  await page.getByRole("button", { name: "Collection" }).press("Enter");
  const portrait = page.getByRole("button", { name: person.name });
  await expect(portrait).toHaveAccessibleDescription(/Gold star/);
  expect(requests).toEqual(["2026"]);
  expect(gestures).toEqual([]);
  await context.setOffline(true);
  await portrait.press("Enter");
  const profile = page.getByRole("dialog", { name: person.name });
  await expect(profile.getByRole("status")).toContainText("Profile unavailable");
  await context.setOffline(false);
  await profile.getByRole("button", { name: "Retry" }).click();
  await expect(profile.getByRole("listitem")).toHaveText([...person.facts]);
  await expect(profile.locator("[data-placement]")).toHaveCount(1);
  expect(requests).toEqual(["2026", person.id, person.id]);
  expect([...new Set(gestures)]).toEqual([person.sprites.placement]);
  await page.keyboard.press("Escape");
  await expect(portrait).toBeFocused();
});

test("five years of portraits keep the grid bounded when jumping and searching", async ({ page }) => {
  const totalDays = 365 * 5;
  const total = totalDays * Rules.Figures;
  const names = new Map<string, string[][]>();
  const days: Record<string, { ids: string[]; stars: boolean[] }> = {};
  for (let day = 0; day < totalDays; day++) {
    const date = new Date(Date.UTC(2019, 0, day + 1)).toISOString().slice(0, 10);
    const year = date.slice(0, 4);
    const labels = names.get(year) ?? [];
    const ids = Array.from({ length: Rules.Figures }, (_, i) => {
      const number = String(day * Rules.Figures + i).padStart(5, "0");
      const id = `person-${number}`;
      labels.push([id, `Person ${number}`, figures[i].sprites.standing]);
      return id;
    });
    names.set(year, labels);
    days[date] = { ids, stars: ids.map(() => true) };
  }
  await page.addInitScript(({ key, data }) => {
    localStorage.setItem(key, data);
  }, { key: StorageKey.Collection, data: JSON.stringify({ days }) });
  const years: string[] = [];
  await page.route("**/api/collection/index?*", (route) => {
    const year = new URL(route.request().url()).searchParams.get("year")!;
    years.push(year);
    return route.fulfill({ json: names.get(year) });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Collection" }).press("Enter");
  const grid = page.getByRole("list", { name: "Portraits in alphabetical order" });
  const cards = grid.getByRole("button");
  await expect(cards.first()).toHaveText("Person 00000");
  await expect(grid.locator("li").first()).toHaveAttribute("aria-setsize", String(total));
  expect(await grid.locator("li").count()).toBeLessThanOrEqual(36);
  await grid.evaluate((list) => { list.scrollTop = list.scrollHeight; });
  await expect(cards.last()).toHaveText(`Person ${total - 1}`);
  await expect(cards.last()).toBeInViewport();
  expect(await grid.locator("li").count()).toBeLessThanOrEqual(36);
  await page.getByRole("searchbox").fill("06000");
  await expect(cards).toHaveText(["Person 06000"]);
  expect(years.sort()).toEqual([...names.keys()]);
});

test("past puzzles restore in small batches and retry only failed days", async ({ page }) => {
  const dates = Array.from({ length: 9 }, (_, i) => `2025-01-0${i + 1}`);
  await page.addInitScript(({ key, dates }) => {
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(dates.map((date) => [date, 100]))));
  }, { key: StorageKey.History, dates });
  const requests: string[] = [];
  const gate = Promise.withResolvers<void>();
  await page.route("**/api/collection?*", async (route) => {
    const date = new URL(route.request().url()).searchParams.get("date")!;
    requests.push(date);
    await gate.promise;
    if (date === dates[1] && requests.filter((day) => day === date).length === 1) return route.abort();
    return route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Collection" }).press("Enter");
  await expect.poll(() => requests.length).toBe(4);
  gate.resolve();
  const dialog = page.getByRole("dialog", { name: "Collection" });
  await dialog.getByRole("button", { name: "Retry" }).click();
  await expect(dialog.getByRole("status")).toHaveCount(0);
  expect(requests.slice(0, dates.length).sort()).toEqual(dates);
  expect(requests.slice(dates.length)).toEqual([dates[1]]);
  await expect(dialog.locator("li button img").first()).toBeVisible();
});

test("first choices, the toughest figure and alphabetical portraits survive a reload", async ({ page, request, isMobile }) => {
  const puzzle: Puzzle = await (await request.get("/api/puzzle")).json();
  const { date, lineup } = puzzle;
  const positions = answers(puzzle);
  const first = positions.slice(1);
  first[0] = 1 - first[0];
  const gapCounts = emptyGapCounts();
  const counts = emptyCounts();
  counts[19] = 24;
  counts[18] = 1;
  gapCounts[0][positions[1]] = 8;
  gapCounts[0][first[0]] = 17;
  gapCounts[1][positions[2]] = 19;
  gapCounts[1][(positions[2] + 1) % 3] = 6;
  const submitted: unknown[] = [];
  await page.route("**/scores", (route) => {
    submitted.push(route.request().postDataJSON());
    return route.fulfill({ json: { date, counts, gapCounts }, headers: { "Access-Control-Allow-Origin": "*" } });
  });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Collection" });
  const collection = page.getByRole("dialog", { name: "Collection", exact: true });
  const cards = collection.locator("li button");
  await activate(open, isMobile);
  await expect(collection).toContainText("Finish a puzzle");
  await expect(cards).toHaveCount(0);
  await expect(collection.locator("img")).toHaveCount(0);
  await activate(collection.getByRole("button", { name: "Close collection" }), isMobile);
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await expect(open).toHaveCount(0);
  const gaps = page.locator("[data-gap]");
  for (const [i, gap] of positions.entries()) {
    if (i === 1) await gaps.nth(first[0]).press("Enter");
    await gaps.nth(gap).press("Enter");
  }
  const hardest = page.getByRole("button", { name: /Toughest today/ });
  await expect(hardest).toContainText(lineup[1].name);
  expect(submitted).toEqual([expect.objectContaining({ firstGuesses: first })]);
  const track = await page.locator("[data-filled]").first().boundingBox();
  expect((await hardest.boundingBox())!.y).toBeGreaterThan(track!.y + track!.height);
  await activate(hardest, isMobile);
  const stats = page.getByRole("region", { name: "First guesses" });
  await expect(stats).toContainText("25 players");
  await expect(stats).toContainText("32% got it right");
  await expect(stats).toContainText("68% chose the spot");
  await expect(stats).toContainText(lineup[0].name);
  await page.keyboard.press("Escape");
  await page.locator("figure").filter({ hasText: lineup[2].name }).getByRole("button").press("Enter");
  await expect(stats).toContainText("Your toughest first-try win");
  await page.keyboard.press("Escape");

  await page.reload();
  await expect(hardest).toBeVisible();
  expect(submitted[1]).toEqual(submitted[0]);
  await activate(open, isMobile);
  const ordered = lineup.map(({ name }) => name).sort((a, b) => a.localeCompare(b, "en-GB"));
  await expect(cards).toHaveText(ordered);
  await expect(collection.locator("li button svg")).toHaveCount(6);
  await expect(collection.getByRole("button", { name: lineup[1].name })).not.toHaveAccessibleDescription(/Gold star/);
  const portrait = collection.getByRole("button", { name: lineup[0].name });
  await expect(portrait).toHaveAccessibleDescription(/Gold star/);
  await portrait.press("Enter");
  const profile = page.getByRole("dialog", { name: lineup[0].name, exact: true });
  await expect(profile.locator("p")).toHaveText(lifespanLabel(lineup[0]));
  await expect(profile.getByRole("listitem")).toHaveText([...lineup[0].facts]);
  if (lineup[0].sprites.placement) await expect(profile.locator("[data-placement]")).toHaveCount(1);
  await expect(stats).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(portrait).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(open).toBeVisible();
});

test("older scores unlock known figures, preserve earned stars and never request future days", async ({ page, request }) => {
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
  await page.addInitScript(({ keys, older, yesterday }) => {
    const turns = Array.from({ length: 7 }, () => ({ guesses: 1, timedOut: false }));
    turns[1].guesses++;
    localStorage.setItem(keys.Completion, JSON.stringify({ date: yesterday, guesses: 8, timeouts: 0, turns }));
    localStorage.setItem(keys.History, JSON.stringify({ [older]: 85, "2999-01-01": 100 }));
  }, { keys: StorageKey, older, yesterday });
  const requests: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.pathname === "/api/collection") requests.push(url.searchParams.get("date")!);
  });
  await page.goto("/");
  for (let i = 0; i < 2; i++) {
    if (i) await page.reload();
    await page.getByRole("button", { name: "Collection" }).press("Enter");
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
