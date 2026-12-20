import { guest, authenticated, expect } from '../fixtures/kumparan.fixture';
import { unavailable } from '../data/article';
import { open, refresh } from '../helpers/navigation';
import { inspected } from '../helpers/ui';
import { HomePage } from '../pages/home.page';

guest('TC07 Membuka artikel melalui halaman Beranda sebagai guest user @guest @ci-safe', async ({ page, auth }) => {
  await open(page, '/');
  await auth.guest();
  const title = await new HomePage(page).openHeadline();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  const body = inspected(page, 'ARTICLE_BODY');
  await body.scrollIntoViewIfNeeded();
  await expect(body).toBeVisible();
  await expect(body).toHaveText(/\S/);
  await auth.guest();
});

authenticated('TC08 Membuka artikel melalui URL yang tersedia sebagai user yang sudah login @authenticated', async ({ article, page, auth }) => {
  await refresh(page);
  await article.readable();
  await auth.authenticated();
});

guest('TC09 Mengakses URL artikel yang tidak tersedia @guest @ci-safe', async ({ page }) => {
  await open(page, unavailable, true);
  const error = inspected(page, 'NOT_FOUND');
  await expect(error).toBeVisible();
  await expect(error).toHaveText(/404|tidak (ditemukan|tersedia)/i);
});
