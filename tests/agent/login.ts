import { expect, type Page } from '@playwright/test';

export async function bukaLogin(page: Page) {
  const verifikasi = page.getByText(/verify you are human|verifikasi keamanan|verifikasi bahwa Anda manusia|checking your browser|just a moment\.\.\./i);
  const respons = await page.goto('/login', { waitUntil: 'domcontentloaded' });
  expect(respons?.ok(), 'Halaman login harus dapat diakses').toBe(true);
  await expect(page).toHaveURL(/^https:\/\/(m\.)?kumparan\.com\/login(?:[?#]|$)/);
  await expect(verifikasi.first(), 'Hentikan jika muncul verifikasi keamanan').toBeHidden();
}
