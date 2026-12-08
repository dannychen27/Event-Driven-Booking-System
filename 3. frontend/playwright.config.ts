import { defineConfig } from "@playwright/test";
import process from "node:process";

export default defineConfig({
  testDir: "../0. tests/frontend/e2e",
  fullyParallel: true,
  workers: 3,
  reporter: "list",
  timeout: 30000,

  use: {
    baseURL: "http://127.0.0.1:5173",
    browserName: "chromium",
    headless: true,
  },

  webServer: {
    command: "npm run dev -- --host 127.0.0.1",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
