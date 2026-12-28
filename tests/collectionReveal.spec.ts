import { expect, test, type Page } from "@playwright/test";
import { StorageKey } from "../src/storageKey";
import { figures } from "../src/game/figures";
import { Rules } from "../src/game/puzzle";
import { activate, openPanel } from "./input";

const cast = figures.slice(0, Rules.Figures);
const labels = cast.map(({ id, name, sprites }) => [id, name, sprites.standing + "?collection"]);

test.beforeEach(async ({ page }) => {
  const day = { ids: cast.map(({ id }) => id), stars: cast.map((_, index) => index === 0) };

  await page.addInitScript(
    ({ key, day }) => {
      localStorage.setItem(key, JSON.stringify({ days: { "2025-01-01": day } }));
    },
    { key: StorageKey.Collection, day }
  );
});

// An eventual visibility assertion misses a blank grid that lasts only one frame.
function firstFrame(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        function sample() {
          const dialog = document.querySelector('dialog[aria-labelledby="collection-title"][open]');

          if (!dialog) {
            return requestAnimationFrame(sample);
          }

          const images = Array.from(dialog.querySelectorAll<HTMLImageElement>("ol img"));

          resolve({
            search: Boolean(dialog.querySelector("input")),
            cards: images.length,
            loaded: images.filter((image) => image.complete && image.naturalWidth > 0).length,
            stars: dialog.querySelectorAll("li button svg").length,
          });
        }

        requestAnimationFrame(sample);
      })
  );
}

test("the first frame includes the resolved labels and portraits on first open and reopen", async ({
  page,
  isMobile,
}) => {
  await page.clock.install();
  const index = Promise.withResolvers<void>();
  const sprites = Promise.withResolvers<void>();

  await page.route("**/api/collection/index?*", async (route) => {
    await index.promise;
    await route.fulfill({ json: labels });
  });
  await page.route("**/*-standing.png?collection", async (route) => {
    await sprites.promise;
    await route.continue();
  });
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Collection" });
  const button = page.getByRole("button", { name: "Collection", exact: true });
  const expected = { search: true, cards: cast.length, loaded: cast.length, stars: 1 };
  const opening = firstFrame(page);
  const request = page.waitForRequest("**/api/collection/index?*");

  await openPanel(page, "Collection", isMobile);
  await request;
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(dialog).toBeHidden();

  const portrait = page.waitForRequest("**/*-standing.png?collection");

  index.resolve();
  await portrait;
  // The deadline for restoring the results screen must not reveal a partially loaded collection.
  await page.clock.fastForward(2000);
  await expect(dialog).toBeHidden();
  sprites.resolve();
  expect(await opening).toEqual(expected);
  await expect(dialog).toContainText("7 /");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  const reopening = firstFrame(page);

  await openPanel(page, "Collection", isMobile);
  expect(await reopening).toEqual(expected);
});

test("dismissing the menu cancels a pending collection", async ({ page, isMobile }) => {
  const index = Promise.withResolvers<void>();

  await page.route("**/api/collection/index?*", async (route) => {
    await index.promise;
    await route.fulfill({ json: labels });
  });
  await page.goto("/");
  const request = page.waitForRequest("**/api/collection/index?*");

  await openPanel(page, "Collection", isMobile);
  await request;
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: "Game menu" })).toBeHidden();
  await activate(page.getByRole("button", { name: "Menu" }), isMobile);
  await expect(page.getByRole("button", { name: "Collection" })).toHaveAttribute("aria-busy", "false");
  index.resolve();
  await activate(page.getByRole("button", { name: "Statistics" }), isMobile);
  await expect(page.getByRole("dialog", { name: "Statistics" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Collection" })).toBeHidden();
});
