import { authenticated, guest, expect } from '../fixtures/kumparan.fixture';
import type { ArticlePage } from '../pages/article.page';
import { closeBackdrop, inspected } from '../helpers/ui';

async function checkOptions(article: ArticlePage) {
  const options = inspected(article.page, 'REACTION_OPTIONS').filter({ visible: true });
  await article.icon('add-emoji');
  await expect(options).toHaveCount(6);
  await closeBackdrop(inspected(article.page, 'REACTION_CLOSE'));
  await expect(options).toHaveCount(0);
}

authenticated('TC13 Membuka pilihan reaction sebagai user yang sudah login @authenticated', async ({ article, auth }) => {
  await checkOptions(article);
  await auth.authenticated();
});

guest('TC14 Membuka pilihan reaction sebagai guest user @guest @ci-safe', async ({ article, auth }) => {
  await checkOptions(article);
  await auth.guestArticle();
});
