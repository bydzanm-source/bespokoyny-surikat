import { defineConfig, devices } from "@playwright/test";

const externalURL = process.env.PLAY_TEST_URL;
const built = process.env.PLAY_TEST_BUILD === "1";
const localURL = built ? "http://127.0.0.1:4173/" : "http://127.0.0.1:5173/";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60000,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: externalURL || localURL,
    trace: "retain-on-failure",
    headless: true,
  },
  projects: [
    { name: "mobile-chrome", use: { ...devices["Pixel 5"] } },
    { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
  ],
  webServer: externalURL
    ? undefined
    : {
        command: built
          ? "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort"
          : "npm run dev -- --host 127.0.0.1 --strictPort",
        url: localURL,
        reuseExistingServer: !process.env.CI,
        timeout: 30000,
      },
});
