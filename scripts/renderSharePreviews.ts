import { chromium } from "@playwright/test";
import { StorageKey } from "../src/game/completion.ts";
import { previewImages } from "../src/site.ts";

// Reuse the landing artwork and fixed cast, independent of today's puzzle.
// Keep the lettering inside the centre 630px even on the wide card.
const framing = `
  main[data-screen] > header, main[data-screen] > :has(> button) { display: none; }
  main [data-scenery] {
    --shore: 305px;
    --beach-height: 192px;
    --reflection-depth: 210px;
    --foreground-height: 183px;
  }
  main [data-scenery] > div:first-child {
    background: linear-gradient(#171e46 calc(100% - 245px), #545990 calc(100% - 80px), #ef9c86);
    --lake: #193052;
    --shallows: #364881;
  }

  main[data-screen] > :has(> h1) { top: 28px; width: 540px; }
  main[data-screen] > :has(> h1) > div { gap: 18px; margin-bottom: 4px; }
  main[data-screen] > :has(> h1) > div img { width: 72px; }
  main[data-screen] > :has(> h1) > div::before, main[data-screen] > :has(> h1) > div::after { width: 165px; }
  main[data-screen] > :has(> h1) p {
    position: absolute;
    inset: 509px 0 auto;
    margin: 0;
    color: #fff2c9;
    font-size: 49px;
    text-shadow: 0 3px #131d3e;
  }

  main > :has(> [data-person]) { bottom: 138px; width: 896px; --figure: 138px; }
  main [data-person]::after { width: 13px; border-width: 3px; }
  main[data-screen] [aria-hidden] > [data-person] > div { height: var(--figure); bottom: 18px; }
  main [data-person] img {
    filter: saturate(1.22) brightness(1.12) drop-shadow(0 4px #121b3d66);
  }

  @media (orientation: portrait) {
    main [data-scenery] {
      --foreground-height: 108px;
      --shore: 329px;
    }
    main[data-screen] > :has(> h1) { top: 22px; }
    main[data-screen] > :has(> h1) p { top: 522px; font-size: 44px; }
    main > :has(> [data-person]) { width: 576px; --figure: 112px; }
  }
`;

const port = process.argv[2] ?? "3000";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce", colorScheme: "light" });
  await page.addInitScript((key) => localStorage.setItem(key, "1"), StorageKey.Instructions);
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.addStyleTag({ content: framing });
  const card = page.locator('main[data-screen="landing"][data-theme="dark"]');
  for (const { url, width, height } of previewImages) {
    // Select the existing desktop and portrait harbour layouts, then frame the card.
    let viewportHeight = 675;
    if (width === height) viewportHeight = 1050;
    await page.setViewportSize({ width, height: viewportHeight });
    await card.evaluate((element, h) => { element.style.height = `${h}px`; }, height);
    await page.evaluate(() => document.fonts.ready);
    await card.screenshot({ path: `public${url}` });
  }
} finally {
  await browser.close();
}
