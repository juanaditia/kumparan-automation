import { defineConfig } from '@playwright/test';
import config from './playwright.config';

if (process.env.CI || process.env.GITHUB_ACTIONS) throw new Error('Setup sesi dan logout hanya boleh dijalankan lokal.');

export default defineConfig({
  ...config,
  testDir: './tests/session',
  outputDir: 'test-results/session',
  preserveOutput: 'never',
  reporter: 'list',
  use: { ...config.use, screenshot: 'off', trace: 'off' },
});
