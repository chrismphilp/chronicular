import { defineConfig } from "@playwright/test";
import { StorageKey } from "./src/game/completion";

const baseURL = "http://127.0.0.1:3185";

const scoresUrl = "http://127.0.0.1:8788/scores";
const localDb = "--local --config worker/wrangler.jsonc --persist-to .wrangler/playwright";

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  webServer: [
    {
      command: `wrangler d1 migrations apply chronicular-scores ${localDb} && wrangler dev ${localDb} --ip 127.0.0.1 --port 8788 --inspector-port 0`,
      url: scoresUrl,
    },
    {
      command: "npm run start -- --port 3185 --hostname 127.0.0.1",
      env: { SCORES_URL: scoresUrl },
      url: baseURL,
    },
  ],
  use: {
    baseURL,
    trace: "retain-on-failure",
    // Gameplay tests start after the one-time guide.
    storageState: {
      cookies: [],
      origins: [{ origin: baseURL, localStorage: [{ name: StorageKey.Instructions, value: "1" }] }],
    },
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium" } },
    {
      name: "compact",
      testMatch: ["**/round.spec.ts", "**/mouse.spec.ts"],
      use: { browserName: "chromium", viewport: { width: 375, height: 667 } },
    },
    {
      name: "phone",
      testIgnore: ["**/touch.spec.ts", "**/mouse.spec.ts", "**/worker.spec.ts"],
      use: {
        browserName: "webkit",
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
