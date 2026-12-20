import { expect, type Page } from '@playwright/test';
import { isSiteOrigin } from '../helpers/navigation';
import { control } from '../helpers/ui';

export class HomePage {
  constructor(readonly page: Page) {}

  async openHeadline() {
    const headline = this.page.getByTestId('media-card-title');
    const link = await control(this.page.locator('a[href*="/kumparannews/"]')
      .filter({ visible: true, has: headline }).first());
    const title = (await link.getByTestId('media-card-title').innerText()).trim();
    expect(title).toMatch(/\S/);
    const target = new URL((await link.getAttribute('href'))!, this.page.url());
    expect(isSiteOrigin(target.origin)).toBe(true);
    await link.click();
    await expect(this.page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname === target.pathname);
    return title;
  }
}
