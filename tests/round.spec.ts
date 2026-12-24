import { expect, test, type Locator, type Page } from "@playwright/test";
import { dailyPuzzle } from "../src/game/puzzle";
import { birthYear, type Figure } from "../src/game/figures";

async function center(element: Locator) {
  await element.hover({ trial: true });
  const bounds = await element.boundingBox();
  if (!bounds) throw new Error("Element has no bounds");
  return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
}

async function play(page: Page) {
  await page.goto("/");
  const date = await page.locator("time").getAttribute("datetime");
  if (!date) throw new Error("Missing daily date");
  await page.getByRole("button", { name: "Play daily" }).click();
  await expect(page.getByRole("heading", { name: "Figure 1 of 7" })).toBeVisible();
  return dailyPuzzle(date).lineup;
}

async function dragTo(page: Page, gap: number) {
  const button = page.getByRole("region", { name: "Current figure" }).getByRole("button");
  const target = page.locator("[data-gap]").nth(gap);
  const to = await center(target);
  const from = await center(button);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await expect(target).toHaveAttribute("data-active", "true");
  const label = await target.getAttribute("aria-label");
  await expect(page.locator("section p")).toHaveText(label ?? "");
  await page.mouse.up();
}

test("plays a full daily round by dragging, including one retry, then replays", async ({ page }) => {
  const lineup = await play(page);
  const sorted: Figure[] = [];
  await expect(page.getByRole("meter")).toHaveCount(0);

  for (const figure of lineup) {
    await expect(page.getByRole("heading", { name: figure.name })).toBeVisible();
    const gap = sorted.filter((placed) => placed.year < figure.year).length;
    if (sorted.length === 1) {
      await dragTo(page, 1 - gap);
      await expect(page.getByText(/Try (earlier|later)/)).toBeVisible();
      await expect(page.getByText(/−5 points/)).toBeVisible();
      await expect(page.locator("figure")).toHaveCount(1);
    }
    await dragTo(page, gap);
    sorted.splice(gap, 0, figure);
    await expect(page.locator("figure")).toHaveCount(sorted.length);
  }

  await expect(page.getByText("7 figures in 8 guesses")).toBeVisible();
  await expect(page.getByText("95 / 100 points")).toBeVisible();
  await expect(page.locator("figcaption strong")).toHaveText(sorted.map(birthYear));
  await expect(page.locator("[data-gap]")).toHaveCount(0);
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator("figure")).toHaveCount(0);
  await expect(page.getByText(/points$/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: lineup[0].name })).toBeVisible();
});

test("help, keyboard, in-memory resume and refresh", async ({ page }) => {
  const lineup = await play(page);
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: `Place ${lineup[0].name}` }).press("Enter");
  await expect(page.getByRole("button", { name: "Start the timeline" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("figure")).toHaveCount(1);
  await page.getByRole("button", { name: "Chronicular home" }).click();
  await page.getByRole("button", { name: "Resume game" }).click();
  await expect(page.locator("figure")).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("button", { name: "Play daily" })).toBeVisible();
});

test("dropping outside and Escape cancel the drag", async ({ page }) => {
  await play(page);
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
