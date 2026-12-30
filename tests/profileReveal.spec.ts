import { expect, test, type Page } from "@playwright/test";
import type { Puzzle } from "../src/game/puzzle";
import { dailyPuzzle } from "../src/game/schedule";
import { seedCollection, seedCompletion } from "./savedGame";
import { activate, openPanel } from "./input";

async function openCollection(page: Page, touch: boolean) {
  const { date, lineup: cast } = await dailyPuzzle("2026-12-26");
  const day = { ids: cast.map(({ id }) => id), stars: cast.map(() => true) };

  await seedCollection(page, { [date]: day });
  await page.goto("/");
  await openPanel(page, "Collection", touch);
  const collection = page.getByRole("dialog", { name: "Collection" });

  await expect(collection).toBeVisible();

  return { collection, cast };
}

function firstProfileFrame(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        function sample() {
          const dialog = document.querySelector('dialog[aria-labelledby="figure-name"][open]');

          if (!dialog) {
            return requestAnimationFrame(sample);
          }

          const sprite = dialog.querySelector<HTMLImageElement>(
            '[data-placement="play"] img, [data-animated="false"] img'
          );

          resolve({
            name: dialog.querySelector("h2")?.textContent,
            facts: dialog.querySelectorAll("li").length,
            sprite: sprite?.complete && sprite.naturalWidth > 0,
            loading: Boolean(dialog.querySelector('[role="status"]')),
            height: dialog.clientHeight,
          });
        }

        requestAnimationFrame(sample);
      })
  );
}

test("a collection profile opens once with its facts and first animation frame", async ({
  page,
  isMobile,
}) => {
  const { collection, cast } = await openCollection(page, isMobile);
  const person = cast[0];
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
    name: person.name,
    facts: 3,
    sprite: true,
    loading: false,
    height: await profile.evaluate((node) => node.clientHeight),
  });
});

test("Escape and a different selection cancel a slow profile without closing the collection", async ({
  page,
  isMobile,
}) => {
  const { collection, cast } = await openCollection(page, isMobile);
  const [first, second] = cast;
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
  await expect(page.getByRole("dialog", { name: second.name }).getByRole("listitem")).toHaveText([
    ...second.facts,
  ]);
  await page.keyboard.press("Escape");
  await expect(collection.getByRole("button", { name: second.name })).toBeFocused();
});

test("restored results reveal a ready sprite and only request available gestures", async ({
  page,
  request,
}) => {
  const { date, lineup: cast }: Puzzle = await (await request.get("/api/puzzle")).json();
  const person = cast[0];
  const expectedGestures = [person.sprites.placement].filter(Boolean);

  await seedCompletion(page, { date, guesses: 7, timeouts: 0 });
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

  if (person.sprites.placement) {
    await expect.poll(() => gestures).toEqual(expectedGestures);
    await expect(profile).toBeHidden();
  }

  art.resolve();
  expect(await opening).toMatchObject({ name: person.name, facts: 3, sprite: true, loading: false });
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.press("Enter");
  await expect(profile.locator("img")).toBeVisible();
  await expect(profile.locator("[data-placement]")).toHaveCount(0);
  expect(gestures).toEqual(expectedGestures);
});
