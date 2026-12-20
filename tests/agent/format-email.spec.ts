import { expect, test } from '../fixtures/kumparan.fixture';
import { bukaLogin } from './login';

test.describe('Validasi login tamu', () => {
  test('TC05 Login menggunakan format email tidak valid', async ({ page }) => {
    await bukaLogin(page);
    const email = page.getByPlaceholder('Email', { exact: true });
    const tombolMasuk = page.getByTestId('btn-save');
    await expect(email).toBeVisible();
    await expect(email).toBeEditable();

    await email.fill('test@');
    await expect(email).toHaveValue('test@');
    await email.press('Tab');

    await expect(page.getByText('Format email salah', { exact: true })).toBeVisible();
    await expect(tombolMasuk).toHaveAccessibleName('Masuk');
    await expect(tombolMasuk).toBeDisabled();
    await expect(page).toHaveURL(/^https:\/\/(m\.)?kumparan\.com\/login(?:[?#]|$)/);
  });
});
