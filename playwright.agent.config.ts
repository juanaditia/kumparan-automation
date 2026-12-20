import { defineConfig } from '@playwright/test';
import web from './playwright.config';

export default defineConfig({
  ...web,
  testDir: './tests/agent',
  outputDir: 'test-results/agent',
  reporter: 'list',
  use: { ...web.use, headless: false, screenshot: 'off', trace: 'off' },
});
