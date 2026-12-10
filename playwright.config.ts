import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

// The specs read the DB (test data, OTP seeding, cleanup) with the same env as the app.
if (existsSync(".env")) process.loadEnvFile(".env");

const PORT = Number(process.env.PW_PORT ?? 3100);
/** Point at a deployment (e.g. a Vercel preview) to skip the local server. */
const externalBaseURL = process.env.PW_BASE_URL;
const baseURL = externalBaseURL ?? `http://localhost:${PORT}`;

/**
 * Phase 6 (SPEC §8):
 * - `pnpm test:e2e`    home sections, search → PDP → cart → checkout, 404 (tests/e2e)
 * - `pnpm test:visual` every [data-section] at 1440 and 390 → tests/visual/__out__/ (no pixel diff)
 * Both run against a production build (`next build && next start`) unless PW_BASE_URL is set.
 */
export default defineConfig({
  testDir: "tests",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "e2e",
      testDir: "tests/e2e",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "visual",
      testDir: "tests/visual",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: process.env.PW_SKIP_BUILD ? `pnpm start --port ${PORT}` : `pnpm build && pnpm start --port ${PORT}`,
        url: baseURL,
        timeout: 600_000,
        reuseExistingServer: !process.env.CI,
        stdout: "ignore",
        stderr: "pipe",
      },
});
