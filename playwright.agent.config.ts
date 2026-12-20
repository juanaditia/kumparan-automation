import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/agent',
  outputDir: 'test-results/agent',
  reporter: 'list',
  workers: 1,
  retries: 0,
  maxFailures: 1,
  use: {
    baseURL: 'https://kumparan.com',
    testIdAttribute: 'data-qa-id',
    headless: false,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
  ],
});
