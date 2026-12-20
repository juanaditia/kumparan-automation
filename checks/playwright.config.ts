import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'offline.spec.ts',
  outputDir: '../test-results/offline',
  reporter: process.env.CI ? 'list' : [['list'], ['html', { outputFolder: 'offline-report', open: 'never' }]],
  workers: 1,
  retries: 0,
  use: { offline: true, serviceWorkers: 'block', testIdAttribute: 'data-qa-id' },
});
