import { test } from '@playwright/test';
import { bukaLogin } from './login';

test('seed', async ({ page }) => {
  await bukaLogin(page);
});
