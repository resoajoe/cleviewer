import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/smoke",
  timeout: 30_000,
  fullyParallel: false,
  use: {
    browserName: "chromium",
    ...(process.env.CI ? {} : { channel: "chrome" }),
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 960, height: 720 },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run build && npm run preview -- --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
