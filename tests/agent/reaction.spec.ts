import { expect, test } from '../fixtures/kumparan.fixture';
import { article } from '../data/article';
import { open } from '../helpers/navigation';
import { closeBackdrop } from '../helpers/ui';
import { AuthPage } from '../pages/auth.page';

test.describe('Artikel untuk tamu', () => {
  test('TC14 Membuka pilihan reaction sebagai tamu', async ({ page }) => {
    await open(page, article.path);
    const alamat = page.url();
    await expect(page.getByTestId('story-title')).toHaveText(article.title);
    await expect(page.getByTestId('story-paragraph').filter({ hasText: /\S/ }).first()).toBeVisible();

    await page.getByTestId('add-emoji').click();
    const panel = page.getByTestId('reaction-popup-container');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button').filter({ visible: true })).toHaveCount(6);

    await closeBackdrop(page.locator('body > div').filter({ has: panel }));
    await expect(panel).toBeHidden();
    await expect(page).toHaveURL(alamat);
    await new AuthPage(page).guestArticle();
  });
});
