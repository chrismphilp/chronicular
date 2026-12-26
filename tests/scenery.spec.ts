import { expect, test, type Page } from "@playwright/test";
import { activate } from "./input";

function animatedDetails(page: Page) {
  return page.evaluate(() => {
    const animations = document.getAnimations().filter((a) => a instanceof CSSAnimation);
    return animations.map((a) => a.animationName.split("_").at(-1));
  });
}

test("the harbour keeps its breeze in both themes and only blinks at night", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const shared = ["wave", "rise", "flicker", "shimmer", "drift", "lap", "froth"];
  const night = ["dim", "twinkle", "lightsOut"];

  const day = await animatedDetails(page);
  expect(day).toEqual(expect.arrayContaining(shared));
  expect(day).not.toContain("twinkle");

  await activate(page.getByRole("button", { name: "Switch to dark mode" }), isMobile);
  await expect.poll(() => animatedDetails(page)).toEqual(expect.arrayContaining([...shared, ...night]));
  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await expect.poll(() => animatedDetails(page)).toEqual(expect.arrayContaining(shared));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => animatedDetails(page)).toEqual([]);
  await activate(page.getByRole("button", { name: "Switch to light mode" }), isMobile);
  expect(await animatedDetails(page)).toEqual([]);
});
