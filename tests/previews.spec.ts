import { expect, test } from "@playwright/test";
import { previewImages, siteUrl } from "../src/site";

test.use({ javaScriptEnabled: false });

test("the initial HTML sets the search title and description and excludes the rules from snippets", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Chronicular | Daily History Game");
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
    "content",
    "Who was born first, Einstein or Churchill? Use the clues to put seven famous people in order of birth. Play a new puzzle every day."
  );
  await expect(page.locator("dialog div[data-nosnippet]")).toContainText("30 seconds");
});

for (const userAgent of ["facebookexternalhit/1.1", "WhatsApp/2.22.20.72 A"]) {
  test.describe(userAgent, () => {
    test.use({ userAgent });

    test("the initial HTML advertises the wide and square cards without JavaScript", async ({ page }) => {
      await page.goto("/");
      const meta = (property: string) => page.locator(`head meta[property="${property}"]`);
      const title = "Chronicular | Daily History Game";

      await expect(meta("og:title")).toHaveAttribute("content", title);
      await expect(page.locator('head meta[name="twitter:title"]')).toHaveAttribute("content", title);
      const description = "Find your favourite figures their place in history.";

      await expect(meta("og:description")).toHaveAttribute("content", description);
      await expect(page.locator('head meta[name="twitter:description"]')).toHaveAttribute(
        "content",
        description
      );
      await expect(meta("og:url")).toHaveAttribute("content", siteUrl);
      await expect(meta("og:image")).toHaveCount(2);

      for (const [index, image] of previewImages.entries()) {
        await expect(meta("og:image").nth(index)).toHaveAttribute("content", siteUrl + image.url);
        await expect(meta("og:image:width").nth(index)).toHaveAttribute("content", String(image.width));
        await expect(meta("og:image:height").nth(index)).toHaveAttribute("content", String(image.height));
        await expect(meta("og:image:alt").nth(index)).toHaveAttribute("content", /\S/);
      }
    });
  });
}

test("preview PNGs match the advertised sizes and fit the WhatsApp byte limit", async ({ request }) => {
  expect(previewImages.map(({ width, height }) => [width, height])).toEqual([
    [1200, 630],
    [630, 630],
  ]);

  for (const image of previewImages) {
    const response = await request.get(image.url);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    const png = await response.body();

    expect(png.length).toBeLessThan(600_000);
    // The first two fields of the PNG IHDR chunk are its pixel dimensions.
    expect(png.readUInt32BE(16)).toBe(image.width);
    expect(png.readUInt32BE(20)).toBe(image.height);
  }
});
