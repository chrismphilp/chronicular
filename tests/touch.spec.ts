import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

test("touch drag places a figure without moving the viewport", async ({ page }) => {
  const client = await page.context().newCDPSession(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Play daily" }).tap();
  const throne = page.getByRole("region").getByRole("button");
  const target = page.locator("[data-gap]");

  await expect(throne).toBeVisible();
  const seat = await throne.boundingBox();
  const gap = await target.boundingBox();

  if (!seat || !gap) {
    throw new Error("Expected a throne and a drop target");
  }

  const x = seat.x + seat.width / 2;
  const start = seat.y + seat.height / 2;
  const distance = gap.y + gap.height / 2 - start;

  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y: start }],
  });

  for (let step = 1; step <= 12; step++) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: start + (distance * step) / 12 }],
    });
  }

  await expect(target).toHaveAttribute("data-active", "true");
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.locator("figure")).toHaveCount(1);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
