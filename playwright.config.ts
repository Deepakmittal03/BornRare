import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  use: {
    baseURL: "http://127.0.0.1:3199",
    headless: true,
  },
  webServer: {
    command: "npx next start -p 3199",
    url: "http://127.0.0.1:3199",
    reuseExistingServer: true,
    timeout: 60_000,
    env: {
      LOCAL_DEV_MODE: "true",
    },
  },
});
