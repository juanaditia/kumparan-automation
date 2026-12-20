import { guest, authenticated, expect } from '../fixtures/kumparan.fixture';
import { article as reference } from '../data/article';
import { ArticlePage } from '../pages/article.page';
import { articleURL, open } from '../helpers/navigation';
import { control, inspected } from '../helpers/ui';
import { isDestination, referencesArticle, type Destination } from '../helpers/share';

guest('TC10 Menyalin URL artikel sebagai guest user @guest @ci-safe', async ({ context, page, article }) => {
  const { origin } = articleURL(page.url());
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await page.bringToFront();
  await page.evaluate(() => navigator.clipboard.writeText(''));
  await article.icon('copy');
  await expect.poll(() => page.evaluate(async () => !!(await navigator.clipboard.readText()))).toBe(true);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const url = articleURL(copied);
  expect(url.pathname).toBe(reference.path);
  const target = await context.newPage();
  try {
    await open(target, url.href);
    await new ArticlePage(target).readable();
  } finally {
    await target.close();
  }
});

async function checkShare(article: ArticlePage, platform: Destination) {
  const { page } = article;
  if (platform !== 'WhatsApp') await article.icon('send');
  const context = page.context();
  const [request] = await Promise.all([
    context.waitForEvent('request', {
      predicate: req => req.isNavigationRequest() && isDestination(new URL(req.url()), platform),
      timeout: 15_000,
    }),
    platform === 'WhatsApp'
      ? article.icon('whatsapp')
      : control(inspected(page, platform === 'Facebook' ? 'SHARE_FACEBOOK' : 'SHARE_X')).then(link => link.click()),
  ]);
  expect(referencesArticle(new URL(request.url())), 'Referensi artikel pada URL share').toBe(true);
  const target = () => context.pages().find(tab => isDestination(new URL(tab.url()), platform));
  await expect.poll(() => !!target(), { message: 'Popup atau redirect tidak terlihat' }).toBe(true);
  const tab = target()!;
  if (tab === page) {
    await page.goBack({ waitUntil: 'domcontentloaded' });
  } else {
    await tab.close();
  }
  await article.readable();
}

authenticated('TC11 Membagikan artikel melalui WhatsApp @partial', async ({ article }) => {
  await checkShare(article, 'WhatsApp');
});

authenticated('TC12 Membagikan artikel melalui Facebook dan X @partial', async ({ article }) => {
  authenticated.setTimeout(60_000);
  await checkShare(article, 'Facebook');
  await checkShare(article, 'X');
});
