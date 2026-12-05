import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

const production = process.env.E2E_PRODUCTION === "1";
const { combinedEnv } = loadEnvConfig(process.cwd(), !production);
const accountsConfigured = Boolean(combinedEnv.NEXT_PUBLIC_SUPABASE_URL && combinedEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "/tmp/hanlu-playwright-results",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  metadata: { accountsConfigured },
  use: {
    baseURL: "http://127.0.0.1:4317",
    trace: "retain-on-failure",
    ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}),
  },
  webServer: {
    command: production ? "npm run start" : "npm run dev",
    url: "http://127.0.0.1:4317",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  // The app is mobile first, so every flow runs on a phone. Desktop repeats only the specs whose layout differs
  // there (public site header, side navigation, study sheets, the offline shell); flows that need a wide column
  // set their own viewport.
  projects: [
    { name: "chromium-mobile", use: devices["Pixel 7"] },
    {
      name: "chromium-desktop",
      use: devices["Desktop Chrome"],
      testMatch: ["landing.spec.ts", "grammar-tab.spec.ts", "guides.spec.ts", "critical-flow.spec.ts"],
    },
  ],
});
