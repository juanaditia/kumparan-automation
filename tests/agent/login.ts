import { expect, type Page } from '@playwright/test';

export async function bukaLogin(page: Page) {
  if (process.env.KUMPARAN_LIVE !== '1') {
    throw new Error('Aktifkan KUMPARAN_LIVE=1 untuk pengujian tamu.');
  }

  page.on('response', respons => {
    if ([403, 429].includes(respons.status())) {
      const alasan = `Hentikan pengujian. HTTP ${respons.status()}`;
      console.error(alasan);
      void page.context().close({ reason: alasan });
    }
  });

  const verifikasi = page.getByText(/verify you are human|verifikasi keamanan|verifikasi bahwa Anda manusia|checking your browser|just a moment\.\.\./i);
  await page.addLocatorHandler(verifikasi.first(), async () => {
    throw new Error('Hentikan pengujian. Verifikasi keamanan diperlukan.');
  });
  const respons = await page.goto('/login', { waitUntil: 'domcontentloaded' });
  expect(respons?.ok(), 'Halaman login harus dapat diakses').toBe(true);
  await expect(page).toHaveURL(/^https:\/\/(m\.)?kumparan\.com\/login(?:[?#]|$)/);
  await expect(verifikasi.first(), 'Hentikan jika muncul verifikasi keamanan').toBeHidden();
}
