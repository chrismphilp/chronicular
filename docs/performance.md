# Local load measurements

Lighthouse 13.9.1 audited the landing page on 24 December 2026 using a local production build. The baseline is one run per device before the harbour change. The final column gives the median of three fresh runs per device. Live hosting and network latency can change these timings.

| Device | Measurement | Before | Final |
| --- | --- | ---: | ---: |
| Mobile | Performance | 99 | 100 |
| Mobile | Largest contentful paint | 2.11 s | 0.98 s |
| Mobile | Transferred | 327 KiB | 210 KiB |
| Desktop | Performance | 100 | 100 |
| Desktop | Largest contentful paint | 0.52 s | 0.24 s |
| Desktop | Transferred | 401 KiB | 210 KiB |

All six final reports scored 100 for accessibility, best practices and SEO. Median total blocking time and cumulative layout shift were zero on both devices.

## Where the time went

- The browser used to fetch the title panorama and the hidden game panorama on desktop. A single [harbour illustration](../public/art/harbour.svg) now covers all six layouts and themes. It transferred about 6.4 KiB.
- The initial HTML prioritises the harbour, the wordmark and the pixel font. The browser fetches the second font when it needs to display the instructions, clues or results.
- The stylesheets stay separate so the browser can reuse them. A test with inline CSS increased the HTML transfer on a second visit from 6.3 KiB to 18.3 KiB. The inline version also took longer to paint the main content on mobile.
- The [production cache settings](../next.config.ts) keep figure PNGs fresh for 30 days. Give replacement art a new filename if players need it immediately. The daily puzzle still comes from the server on each visit.

Lighthouse still identified unused code in the shared Next.js and React bundles, stylesheet requests that block the first paint and short cache lifetimes for the unversioned SVGs. A separate Chromium drag check recorded a 16.7 ms median frame interval over 215 frames, with no long tasks or extra image downloads during the drag.

## Repeat the audit

Build and serve the game locally with `npm run build && npm run start -- --hostname 127.0.0.1 --port 3191`. With the Playwright Chromium browser installed, run these commands in a second terminal from the project root.

```sh
export CHROME_PATH="$(node -p "require('playwright').chromium.executablePath()")"
mkdir -p playwright-report/lighthouse
for run in 1 2 3; do
  for device in mobile desktop; do
    preset=""
    if [ "$device" = desktop ]; then preset=--preset=desktop; fi
    npx --yes lighthouse@13.9.1 http://127.0.0.1:3191/ $preset \
      --chrome-flags="--headless --disable-gpu" \
      --only-categories=performance,accessibility,best-practices,seo \
      --output=html --output-path="playwright-report/lighthouse/$device-$run.html"
  done
done
```
