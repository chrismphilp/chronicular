import { expect, test, type Page } from "@playwright/test";
import { StorageKey } from "../src/game/completion";
import type { Puzzle } from "../src/game/puzzle";
import { dailyPuzzle } from "../src/game/schedule";
import { activate, openPanel } from "./input";

async function openCollection(page: Page, touch: boolean) {
  const { date, lineup } = await dailyPuzzle("2026-12-26");
  const day = { ids: lineup.map(({ id }) => id), stars: lineup.map(() => true) };
  await page.addInitScript(({ key, date, day }) => {
    localStorage.setItem(key, JSON.stringify({ days: { [date]: day } }));
  }, { key: StorageKey.Collection, date, day });
  await page.goto("/");
  await openPanel(page, "Collection", touch);
  const collection = page.getByRole("dialog", { name: "Collection" });
  await expect(collection).toBeVisible();
  return { collection, lineup };
}

function firstProfileFrame(page: Page) {
  return page.evaluate(() => new Promise((resolve) => {
    function sample() {
      const dialog = document.querySelector('dialog[aria-labelledby="figure-name"][open]');
      if (!dialog) return requestAnimationFrame(sample);
      const strip = dialog.querySelector<HTMLImageElement>('[data-placement="play"] img');
      resolve({
        name: dialog.querySelector("h2")?.textContent,
        facts: dialog.querySelectorAll("li").length,
        sprite: strip?.complete && strip.naturalWidth > 0,
        loading: Boolean(dialog.querySelector('[role="status"]')),
        height: dialog.clientHeight,
      });
    }
    requestAnimationFrame(sample);
  }));
}

test("a collection profile opens once with its facts and first animation frame", async ({ page, isMobile }) => {
  const { collection, lineup } = await openCollection(page, isMobile);
  const person = lineup[0];
  const profile = page.getByRole("dialog", { name: person.name });
  const data = Promise.withResolvers<void>();
  const art = Promise.withResolvers<void>();
  const profilePath = `**/api/collection?*id=${person.id}`;
  const stripPath = person.sprites.placement!;
  await page.route(profilePath, async (route) => {
    await data.promise;
    await route.continue();
  });
  await page.route(stripPath, async (route) => {
    await art.promise;
    await route.continue();
  });
  const opening = firstProfileFrame(page);
  const fetching = page.waitForRequest(profilePath);
  await activate(collection.getByRole("button", { name: person.name }), isMobile);
  await fetching;
  await expect(profile).toBeHidden();
  const drawing = page.waitForRequest(stripPath);
  data.resolve();
  await drawing;
  await expect(profile).toBeHidden();
  art.resolve();
  await expect(profile.getByRole("listitem")).toHaveText([...person.facts]);
  expect(await opening).toEqual({
    name: person.name, facts: 3, sprite: true, loading: false,
    height: await profile.evaluate((node) => node.clientHeight),
  });
});

test("Escape and a different selection cancel a slow profile without closing the collection", async ({ page }) => {
  const { collection, lineup } = await openCollection(page, false);
  const [first, second] = lineup;
  const path = `**/api/collection?*id=${first.id}`;
  const data = Promise.withResolvers<void>();
  await page.route(path, async (route) => {
    await data.promise;
    await route.continue();
  });
  async function selectFirst() {
    const request = page.waitForRequest(path);
    await collection.getByRole("button", { name: first.name }).press("Enter");
    await request;
  }
  await selectFirst();
  await page.keyboard.press("Escape");
  await expect(collection).toBeVisible();
  await expect(page.locator("#figure-name")).toHaveCount(0);
  await selectFirst();
  await collection.getByRole("button", { name: second.name }).press("Enter");
  data.resolve();
  await expect(page.getByRole("dialog", { name: second.name }).getByRole("listitem")).toHaveText([...second.facts]);
  await page.keyboard.press("Escape");
  await expect(collection.getByRole("button", { name: second.name })).toBeFocused();
});

test("restored results wait for the chosen gesture and skip it for reduced motion", async ({ page, request }) => {
  const { date, lineup }: Puzzle = await (await request.get("/api/puzzle")).json();
  const person = lineup[0];
  await page.addInitScript(({ key, date }) => {
    localStorage.setItem(key, JSON.stringify({ date, guesses: 7, timeouts: 0 }));
  }, { key: StorageKey.Completion, date });
  const art = Promise.withResolvers<void>();
  const gestures: string[] = [];
  await page.route("**/*-placement.webp", async (route) => {
    gestures.push(new URL(route.request().url()).pathname);
    await art.promise;
    await route.continue();
  });
  await page.goto("/");
  const button = page.getByRole("button", { name: `Facts about ${person.name},` });
  const profile = page.getByRole("dialog", { name: person.name });
  const opening = firstProfileFrame(page);
  await button.press("Enter");
  await expect.poll(() => gestures).toEqual([person.sprites.placement]);
  await expect(profile).toBeHidden();
  art.resolve();
  expect(await opening).toMatchObject({ name: person.name, facts: 3, sprite: true, loading: false });
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.press("Enter");
  await expect(profile.locator("img")).toBeVisible();
  await expect(profile.locator("[data-placement]")).toHaveCount(0);
  expect(gestures).toEqual([person.sprites.placement]);
});
