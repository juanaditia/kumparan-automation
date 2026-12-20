import { expect, test } from '../fixtures/kumparan.fixture';

test('Sesi tamu untuk eksplorasi artikel', async ({ page }) => {
  await expect(page).toHaveURL('about:blank');
  expect(await page.context().storageState()).toEqual({ cookies: [], origins: [] });
});
