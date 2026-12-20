import { test as base, expect } from '@playwright/test';
import { AuthPage } from '../pages/auth.page';
import { ArticlePage } from '../pages/article.page';
import { readState } from '../helpers/state';
import { missingLocators } from '../data/locators';
import { blocked } from '../helpers/blocked';

export const guest = base.extend<{ auth: AuthPage; article: ArticlePage; preflight: void }>({
  storageState: { cookies: [], origins: [] },
  preflight: [async ({ isMobile }, use, info) => {
    const id = info.title.split(' ')[0];
    if (process.env.KUMPARAN_LIVE !== '1') {
      return blocked('Akses production dinonaktifkan. Lihat README.');
    }
    const missing = missingLocators(id, !!isMobile);
    if (missing.length) return blocked(`Locator belum tersedia untuk ${missing.join(', ')}`);
    await use();
  }, { auto: true }],
  auth: async ({ page }, use) => { await use(new AuthPage(page)); },
  article: async ({ page, auth, isMobile }, use, info) => {
    const article = new ArticlePage(page);
    const isGuest = info.title.includes('@guest');
    if (isGuest && isMobile) {
      expect(await page.context().storageState()).toEqual({ cookies: [], origins: [] });
    }
    await article.openReference();
    if (!isGuest) await auth.authenticated();
    else if (!isMobile) await auth.guest();
    await use(article);
  },
});

export const authenticated = guest.extend({
  screenshot: ['off', { scope: 'worker' }],
  trace: ['off', { scope: 'worker' }],
  storageState: async ({}, use, info) => {
    const state = readState(info.project.name);
    if (!state) return blocked(`State login tidak tersedia atau tidak terbaca. Jalankan npm run login -- --project=${info.project.name}`);
    await use(state);
  },
});
export { expect };
