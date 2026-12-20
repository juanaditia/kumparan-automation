import { expect, type Page } from '@playwright/test';
import { isSiteOrigin } from '../helpers/navigation';
import { control } from '../helpers/ui';

export class HomePage {
  constructor(readonly page: Page) {}

  async openHeadline() {
    const headlines = this.page.getByRole('link').filter({ visible: true, hasText: /\S.{24}/ });
    const headline = headlines.and(this.page.locator('a[href*="/kumparannews/"]')).first();
    const link = await control(headline);
    const title = (await link.innerText()).trim();
    const target = new URL((await link.getAttribute('href'))!, this.page.url());
    expect(isSiteOrigin(target.origin)).toBe(true);
    await link.click();
    await expect(this.page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname === target.pathname);
    return title;
  }
}
