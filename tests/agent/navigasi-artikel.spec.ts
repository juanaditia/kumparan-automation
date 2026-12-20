import { expect, test } from '../fixtures/kumparan.fixture';
import { isSiteOrigin, open } from '../helpers/navigation';
import { AuthPage } from '../pages/auth.page';

test.describe('Artikel untuk tamu', () => {
  test('TC07 Membuka artikel melalui Beranda sebagai tamu', async ({ page, context }) => {
    await open(page, '/');
    const judul = page.locator('a[href*="/kumparannews/"]').getByTestId('media-card-title').filter({ visible: true }).first();
    await expect(judul).toBeVisible();

    const teks = (await judul.innerText()).trim();
    expect(teks).toMatch(/\S/);
    await judul.scrollIntoViewIfNeeded();
    const tautan = await judul.evaluate(elemen => {
      const kartu = elemen.closest('a')!;
      const area = elemen.getBoundingClientRect();
      const titik = document.elementFromPoint(area.x + area.width / 2, area.y + area.height / 2);
      return { href: kartu.href, target: kartu.target, aman: elemen.contains(titik) };
    });
    const tujuan = new URL(tautan.href);
    expect(isSiteOrigin(tujuan.origin) && !tujuan.username && !tujuan.password).toBe(true);
    expect(tujuan.pathname).toMatch(/^\/kumparannews\/[^/]+\/?$/);
    expect(['', '_self']).toContain(tautan.target);
    expect(tautan.aman).toBe(true);
    await judul.click();
    await expect(page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname === tujuan.pathname);
    expect(context.pages()).toHaveLength(1);
    await expect(page.getByTestId('story-title')).toHaveText(teks);

    const paragraf = page.getByTestId('story-paragraph').filter({ hasText: /\S/ }).first();
    await paragraf.scrollIntoViewIfNeeded();
    await expect(paragraf).toBeVisible();
    await new AuthPage(page).guestArticle();
  });
});
