import { expect, test } from "@playwright/test";
import { previewImages, siteUrl } from "../src/site";

for (const userAgent of ["facebookexternalhit/1.1", "WhatsApp/2.22.20.72 A"]) {
  test.describe(userAgent, () => {
    test.use({ userAgent, javaScriptEnabled: false });

    test("the initial HTML advertises the wide and square cards without JavaScript", async ({ page }) => {
      await page.goto("/");
      const meta = (property: string) => page.locator(`head meta[property="${property}"]`);
      await expect(meta("og:title")).toHaveAttribute("content", /Chronicular/);
      const description = "Find your favourite figures their place in history.";
      await expect(meta("og:description")).toHaveAttribute("content", description);
      await expect(page.locator('head meta[name="twitter:description"]')).toHaveAttribute("content", description);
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
  expect(previewImages.map(({ width, height }) => [width, height])).toEqual([[1200, 630], [630, 630]]);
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
