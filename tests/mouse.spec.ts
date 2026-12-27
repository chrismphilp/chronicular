import { expect, test } from "@playwright/test";
import { center } from "./input";
import { loadOvertimeRound } from "./overtime";

test("dropping outside and Escape cancel the drag", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).click();
  const from = await center(page.getByRole("region").getByRole("button"));
  const to = await center(page.locator("[data-gap]"));
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, 10, { steps: 5 });
  await page.mouse.up();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator("figure")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Start the timeline" })).toBeVisible();
  await page.locator("[data-gap]").click();
  await expect(page.locator("figure")).toHaveCount(1);
});

test("a drag can start before the deadline and finish in overtime", async ({ page }) => {
  await loadOvertimeRound(page);
  await page.getByRole("button", { name: "Play daily" }).click();
  await page.getByRole("button", { name: "Start the timeline" }).click();
  await page.getByRole("region").getByRole("button").hover();
  await page.mouse.down();
  const gap = await page.locator("[data-gap]").first().boundingBox();
  if (!gap) throw new Error("Missing timeline gap");
  await page.mouse.move(gap.x + gap.width / 2, gap.y + gap.height / 2);
  await expect(page.locator('[data-active="true"]')).toHaveCount(1);
  await page.clock.fastForward(30_000);
  await expect(page.getByRole("timer").getByText("OVERTIME")).toBeVisible();
  await expect(page.locator("figure")).toHaveCount(1);
  await expect(page.locator('[data-active="true"]')).toHaveCount(1);
  await page.mouse.up();
  await expect(page.locator("figure")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Figure 3 of 7" })).toBeVisible();
  await expect(page.locator('[data-active="true"]')).toHaveCount(0);
});
