import { expect, test } from "@playwright/test";
import { activate } from "./input";

test("three header controls keep help and theme visible and put sound one tap away during play", async ({ page, isMobile }) => {
  await page.goto("/");
  const controls = page.getByRole("group", { name: "Game controls" });
  const menu = controls.getByRole("button", { name: "Menu" });
  const options = page.getByRole("group", { name: "Game menu" });
  const sound = controls.getByRole("button", { name: "Sound effects" });

  await expect(controls.getByRole("button")).toHaveCount(3);
  await expect(controls.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  await expect(controls.getByRole("button", { name: "How to play" })).toBeVisible();
  await activate(menu, isMobile);
  await expect(options.getByRole("button", { name: "Collection" })).toBeVisible();
  await expect(options.getByRole("button", { name: "Statistics" })).toBeVisible();
  await activate(sound, isMobile);
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(options).toBeHidden();

  await activate(menu, isMobile);
  await expect(options).toBeVisible();
  await activate(page.locator("header time"), isMobile);
  await expect(options).toBeHidden();

  await activate(page.getByRole("button", { name: "Play daily" }), isMobile);
  await expect(controls.getByRole("button")).toHaveCount(3);
  await expect(menu).toHaveCount(0);
  await expect(sound).toHaveAttribute("aria-pressed", "true");
});
