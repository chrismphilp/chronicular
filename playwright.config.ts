import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3185";

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  webServer: {
    command: "npm run start -- --port 3185 --hostname 127.0.0.1",
    url: baseURL,
  },
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { browserName: "chromium" } },
    {
      name: "compact",
      testMatch: ["**/round.spec.ts", "**/mouse.spec.ts"],
      use: { browserName: "chromium", viewport: { width: 375, height: 667 } },
    },
    {
      name: "phone",
      testIgnore: ["**/touch.spec.ts", "**/mouse.spec.ts"],
      use: {
        browserName: "webkit",
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
