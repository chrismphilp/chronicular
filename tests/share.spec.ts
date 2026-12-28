import { expect, test } from "@playwright/test";
import { StorageKey } from "../src/storageKey";
import { displayDate } from "../src/game/dates";
import type { Puzzle } from "../src/game/puzzle";
import { activate } from "./input";
import { expectedPlacements } from "./puzzle";

// Measure the result layout without the button's hover and press transforms.
function layout(button: HTMLElement) {
  return [button.offsetLeft, button.offsetTop, button.offsetWidth, button.offsetHeight];
}

test("copying a result is spoiler-free and survives a refresh without the score service", async ({
  page,
  request,
  isMobile,
}) => {
  const { date, lineup: cast }: Puzzle = await (await request.get("/api/puzzle")).json();
  const submissions: unknown[] = [];

  await page.route("**/scores", (route) => {
    submissions.push(route.request().postDataJSON());

    return route.abort();
  });
  await page.addInitScript(() => {
    let clipboard = "";

    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) {
          clipboard = text;
        },
        async readText() {
          return clipboard;
        },
      },
    });
  });
  await page.goto("/");
  const share = page.getByRole("button", { name: "Share Results" });

  await page.getByRole("button", { name: "Play daily" }).press("Enter");
  await expect(share).toHaveCount(0);

  for (const { index, gap } of expectedPlacements(cast)) {
    if (index === 1) {
      await page
        .locator("[data-gap]")
        .nth(1 - gap)
        .press("Enter");
    }

    await page.locator("[data-gap]").nth(gap).press("Enter");
  }

  for (const reload of [false, true]) {
    if (reload) {
      await page.reload();
    }

    await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
    await expect(share).toBeInViewport({ ratio: 1 });
    const before = await share.evaluate(layout);

    await activate(share, isMobile);
    const copied = page.getByRole("button", { name: "Copied!" });

    await expect(copied).toBeVisible();
    expect(await copied.evaluate(layout)).toEqual(before);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      `📜 Chronicular · ${displayDate(date)}\n🟩🟨🟩🟩🟩🟩🟩\n95 / 100 points\nhttps://chronicular.com`
    );
  }

  expect(submissions).toHaveLength(2);
  expect(submissions[0]).not.toHaveProperty("turns");
  expect(submissions[1]).toEqual(submissions[0]);
});

test("a blocked clipboard offers selected text and restores focus to Share Results", async ({
  page,
  request,
  isMobile,
}) => {
  const { date } = await (await request.get("/api/puzzle")).json();

  await page.addInitScript(
    ({ key, date }) => {
      localStorage.setItem(key, JSON.stringify({ date, guesses: 9, timeouts: 0 }));
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async writeText() {
            throw new DOMException("Denied", "NotAllowedError");
          },
        },
      });
    },
    { key: StorageKey.Completion, date }
  );
  await page.goto("/");
  const share = page.getByRole("button", { name: "Share Results" });

  await activate(share, isMobile);
  const dialog = page.getByRole("dialog", { name: "Copy results" });
  const text = dialog.getByRole("textbox");

  await expect(text).toBeFocused();
  await expect(text).toHaveValue(
    `📜 Chronicular · ${displayDate(date)}\n7 figures in 9 guesses\n90 / 100 points\nhttps://chronicular.com`
  );
  expect(
    await text.evaluate(
      (field: HTMLTextAreaElement) => field.selectionStart === 0 && field.selectionEnd === field.value.length
    )
  ).toBe(true);
  await activate(dialog.getByRole("button", { name: "Close" }), isMobile);
  await expect(dialog).toBeHidden();
  await expect(share).toBeFocused();
  await expect(page.getByRole("heading", { name: "90 / 100 points" })).toBeVisible();
});
