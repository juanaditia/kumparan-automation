import { expect, type Page } from '@playwright/test';
import { article } from '../data/article';
import { isSiteOrigin, mobileOrigin, open } from '../helpers/navigation';
import { control, inspected } from '../helpers/ui';

export class ArticlePage {
  constructor(readonly page: Page) {}

  async openReference() {
    await open(this.page, article.path);
    await this.readable();
  }

  async readable() {
    await expect(this.page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname === article.path);
    await expect(this.page.getByText(article.title, { exact: true })).toBeVisible();
    await expect(this.page.getByText(article.excerpt)).toBeVisible();
  }

  async icon(alt: 'add-emoji' | 'message-circle' | 'whatsapp' | 'copy' | 'send') {
    const icon = new URL(this.page.url()).origin === mobileOrigin
      ? this.page.getByTestId(alt)
      : this.page.getByAltText(alt, { exact: true });
    await (await control(icon)).click();
  }

  async openReport() {
    await (await control(this.page.getByRole('link', { name: /^laporkan tulisan$/i }))).click();
    const form = inspected(this.page, 'REPORT_FORM');
    await expect(form).toBeVisible();
    return form;
  }

  async cancelReport() {
    const form = inspected(this.page, 'REPORT_FORM');
    await (await control(inspected(form, 'REPORT_CANCEL'))).click();
    await expect(form).toBeHidden();
    await this.readable();
  }
}
