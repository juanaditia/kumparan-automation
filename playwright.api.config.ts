import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/api',
  outputDir: 'test-results/api',
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/api', open: 'never' }],
  ],
  use: {
    baseURL: 'https://graphqlzero.almansi.me',
  },
});
