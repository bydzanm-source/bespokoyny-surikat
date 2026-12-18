import { defineConfig, devices } from '@playwright/test';

const externalURL = process.env.PLAY_TEST_URL;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: externalURL || 'http://127.0.0.1:5173/',
    trace: 'retain-on-failure',
    headless: true,
  },
  projects: [
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],
  webServer: externalURL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:5173/',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
