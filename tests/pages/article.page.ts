import { expect, type Locator, type Page } from '@playwright/test';
import { article } from '../data/article';
import { isSiteOrigin, mobileOrigin, open } from '../helpers/navigation';
import { control, inspected } from '../helpers/ui';
import { blocked } from '../helpers/blocked';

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
    const icon = alt === 'add-emoji' || alt === 'message-circle' || new URL(this.page.url()).origin === mobileOrigin
      ? this.page.getByTestId(alt)
      : this.page.getByAltText(alt, { exact: true });
    await (await control(icon)).click();
  }

  async openReport() {
    const footer = this.page.getByTestId('story-footer-view');
    const link = footer.getByRole('link', { name: /^laporkan tulisan$/i });
    await expect(link).toBeVisible();
    await link.scrollIntoViewIfNeeded();
    const target = await link.evaluate((element: HTMLAnchorElement) => {
      const box = element.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return { href: element.href, tab: element.target, clear: element.contains(hit) };
    });
    const url = new URL(target.href);
    const path = '/report/story/' + article.path.split('/').at(-1);
    expect(isSiteOrigin(url.origin) && !url.username && !url.password && url.pathname === path,
      'Tautan harus menuju laporan artikel yang sedang dibaca').toBe(true);
    expect(['', '_self'], 'Laporan harus dibuka di tab artikel').toContain(target.tab);
    if (!target.clear) blocked('Tautan laporan tertutup elemen lain. Klik dibatalkan.');
    await link.click();
    const form = inspected(this.page, 'REPORT_FORM');
    await expect(form).toBeVisible();
    return form;
  }

  async checkUnselectedReport(form: Locator) {
    const labels = inspected(form, 'REPORT_REASONS');
    await expect(labels.first()).toBeVisible();
    await expect(form.getByRole('radio')).toHaveCount(await labels.count());
    for (const label of await labels.all()) {
      await expect(label).toBeVisible();
      await expect(label.getByRole('radio')).toHaveJSProperty('checked', false);
    }
    const submit = inspected(form, 'REPORT_SUBMIT');
    await expect(submit).toHaveAccessibleName('Laporkan');
    await expect(submit).toBeDisabled();
  }

  async cancelReport() {
    const form = inspected(this.page, 'REPORT_FORM');
    const cancel = await control(inspected(form, 'REPORT_CANCEL'));
    await expect(cancel).toHaveAccessibleName('Batal');
    if (await cancel.evaluate(el => el instanceof HTMLButtonElement && !!el.form && el.type === 'submit')) {
      blocked('Tombol Batal terhubung ke submit form. Klik dibatalkan.');
    }
    const reportOrigin = new URL(this.page.url()).origin;
    await cancel.click();
    await expect(form).toBeHidden();
    await expect(this.page).toHaveURL(url => isSiteOrigin(reportOrigin) && url.origin === reportOrigin &&
      (url.pathname === article.path || url.pathname === article.path + '/full'));
    if (new URL(this.page.url()).pathname === article.path + '/full') {
      await expect(this.page.getByTestId('story-title')).toHaveText(article.title);
      await expect(this.page.getByTestId('story-title')).toBeVisible();
      await expect(this.page.getByRole('article').getByRole('paragraph').filter({ hasText: /\S/ }).first()).toBeVisible();
      return;
    }
    await this.readable();
  }
}
