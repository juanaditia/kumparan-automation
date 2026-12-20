import { defineConfig, devices } from '@playwright/test';

const ci = !!process.env.CI;

export default defineConfig({
  testDir: './tests/specs',
  outputDir: 'test-results/web',
  forbidOnly: ci,
  fullyParallel: false,
  workers: 1,
  maxFailures: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: ci ? 'list' : [['list'], ['html', { outputFolder: 'playwright-report/web', open: 'never' }]],
  ...(ci && { grep: /@ci-safe/, grepInvert: /@authenticated|@partial/ }),
  use: {
    baseURL: 'https://kumparan.com',
    testIdAttribute: 'data-qa-id',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    screenshot: ci ? 'off' : 'only-on-failure',
    trace: ci ? 'off' : 'retain-on-failure',
    video: 'off',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
  ],
});
