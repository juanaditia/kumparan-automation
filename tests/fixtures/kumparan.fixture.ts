import { test as base, expect } from '@playwright/test';
import { AuthPage } from '../pages/auth.page';
import { ArticlePage } from '../pages/article.page';
import { readState } from '../helpers/state';
import { missingLocators } from '../data/locators';
import { blocked } from '../helpers/blocked';
import { monitorAccess } from '../helpers/access';
import { mobileOrigin } from '../helpers/navigation';

export const test = base.extend<{ accessGuard: void; allowMediaError: boolean }>({
  storageState: { cookies: [], origins: [] },
  allowMediaError: false,
  page: async ({ page, isMobile }, use) => {
    if (isMobile) {
      const closeAd = page.locator('#fo-sarc-con .sarc-close-con > img');
      await page.addLocatorHandler(closeAd, async button => {
        expect(new URL(page.url()).origin).toBe(mobileOrigin);
        expect(await button.evaluate(el => el.closest('a') === null)).toBe(true);
        await button.click();
      }, { times: 1 });
    }
    await use(page);
  },
  accessGuard: [async ({ context, allowMediaError }, use, info) => {
    if ((process.env.CI || process.env.GITHUB_ACTIONS) &&
        (process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || process.env.RUN_LIVE !== 'true' ||
         !info.title.includes('@ci-safe'))) {
      throw new Error('CI memerlukan persetujuan run_live untuk pengujian tamu yang aman.');
    }
    let reason: string | undefined;
    monitorAccess(context, info.title.split(' ')[0], event => {
      if (reason) return;
      info.annotations.push(event);
      if (allowMediaError && event.type === 'external-resource') {
        console.warn(event.description);
        return;
      }
      reason = `BLOCKED ${event.description}`;
      console.error(reason);
      void context.close({ reason });
    });
    await use();
    if (reason) throw new Error(reason);
  }, { auto: true }],
});

export const guest = test.extend<{ auth: AuthPage; article: ArticlePage; preflight: void }>({
  allowMediaError: true,
  preflight: [async ({ isMobile }, use, info) => {
    const missing = missingLocators(info.title.split(' ')[0], !!isMobile);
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
