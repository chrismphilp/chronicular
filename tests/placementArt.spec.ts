import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("each animation starts on the original pixels and ends in a new pose", async ({ page }) => {
  const directory = "/art/figures/";
  const paths = readdirSync("public" + directory)
    .filter((name) => name.endsWith("-placement.webp"))
    .map((name) => directory + name);

  expect(paths.length).toBeGreaterThan(0);
  await page.goto("/");

  await page.evaluate(async (paths) => {
    async function load(path: string) {
      const image = new Image();

      image.src = path;
      await image.decode();

      return image;
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true })!;

    for (const path of paths) {
      const [strip, original] = await Promise.all([
        load(path),
        load(path.replace("-placement.webp", "-standing.png")),
      ]);
      const size = strip.naturalHeight;
      const left = (size - original.naturalWidth) / 2;
      const top = size - original.naturalHeight;

      if (strip.naturalWidth !== 16 * size || !Number.isInteger(left) || top !== 2 + (size % 2)) {
        throw new Error(`Invalid frame grid in ${path}`);
      }

      canvas.width = strip.naturalWidth;
      canvas.height = size;
      context.drawImage(original, left, top);
      const pixels = (x: number) => new Uint32Array(context.getImageData(x, 0, size, size).data.buffer);
      const source = pixels(0);
      const palette = new Set(source);

      context.clearRect(0, 0, size, size);
      context.drawImage(strip, 0, 0);

      if (pixels(0).some((value, i) => value !== source[i])) {
        throw new Error(`Changed first frame in ${path}`);
      }

      const last = pixels(strip.naturalWidth - size);

      if (!last.some(Boolean) || last.every((value, i) => value === source[i])) {
        throw new Error(`Missing final pose in ${path}`);
      }

      const frames = context.getImageData(0, 0, canvas.width, size);

      for (const colour of new Uint32Array(frames.data.buffer)) {
        if (!palette.has(colour)) {
          throw new Error(`Unexpected colour in ${path}`);
        }
      }
    }
  }, paths);
});
