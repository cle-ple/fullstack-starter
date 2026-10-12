import { defineConfig, devices } from "@playwright/test";

import { API_PORT, API_URL, WEB_PORT, WEB_URL } from "./tests/servers.ts";

const DATABASE_URL =
  process.env["E2E_DATABASE_URL"] ??
  "postgres://postgres:postgres@localhost:5432/fullstack_starter_e2e";

export default defineConfig({
  testDir: "tests",
  // Tests share one database and stack.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 2 : 0,
  reporter: process.env["CI"] ? [["github"], ["html"]] : "list",
  use: {
    baseURL: WEB_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: [
        "node scripts/prepare-db.ts",
        'pnpm --filter "@app/api..." build',
        "pnpm --filter @app/api start:prod",
      ].join(" && "),
      url: `${API_URL}/health`,
      env: {
        E2E_DATABASE_URL: DATABASE_URL,
        DATABASE_URL,
        PORT: String(API_PORT),
      },
      reuseExistingServer: !process.env["CI"],
      timeout: 120_000,
    },
    {
      command: [
        'pnpm --filter "@app/web..." build',
        "pnpm --filter @app/web start:standalone",
      ].join(" && "),
      url: WEB_URL,
      env: {
        API_URL,
        PORT: String(WEB_PORT),
        HOSTNAME: "127.0.0.1",
      },
      reuseExistingServer: !process.env["CI"],
      timeout: 180_000,
    },
  ],
});
