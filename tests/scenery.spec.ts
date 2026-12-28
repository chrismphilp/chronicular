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

test("the harbour reacts to a placement and celebrates a fresh finish only", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { lineup } = await (await request.get("/api/puzzle")).json();
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  const years: number[] = [];
  for (const { yearOfBirth } of lineup) {
    const gap = years.filter((previous) => previous < yearOfBirth).length;
    await page.locator("[data-gap]").nth(gap).press("Enter");
    years.push(yearOfBirth);
    if (years.length === 1) {
      await expect.poll(() => animatedDetails(page)).toContain("ripple");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect.poll(() => animatedDetails(page)).toEqual([]);
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }
  }
  await expect.poll(() => animatedDetails(page)).toContain("salute");
  await page.clock.fastForward(1250);
  await expect(page.getByRole("main")).toHaveAttribute("data-celebrating", "false");
  await page.reload();
  await expect(page.getByText("100 / 100 points")).toBeVisible();
  expect(await animatedDetails(page)).not.toContain("salute");
});
