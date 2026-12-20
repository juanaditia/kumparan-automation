import { defineConfig } from '@playwright/test';
import config from './playwright.config';

if (process.env.CI) throw new Error('TC01 dan TC03 hanya boleh dijalankan lokal.');

export default defineConfig({
  ...config,
  testDir: './tests/session',
  outputDir: 'test-results/session',
  reporter: 'list',
  use: { ...config.use, screenshot: 'off', trace: 'off' },
});
