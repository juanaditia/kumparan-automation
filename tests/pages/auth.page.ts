import { expect, type Locator, type Page } from '@playwright/test';
import { control, inspected } from '../helpers/ui';
import { isSiteOrigin, mobileOrigin, open, origin } from '../helpers/navigation';

export class AuthPage {
  constructor(readonly page: Page) {}

  get signIn() {
    return this.page.getByRole('link', { name: 'Masuk', exact: true });
  }

  async guest() {
    const url = new URL(this.page.url());
    if (url.origin === mobileOrigin && url.pathname === '/login') {
      await this.loginControls();
      return;
    }
    const signIn = await control(this.signIn);
    if (url.origin === origin && url.pathname === '/login' && await signIn.getAttribute('href') === '') {
      await this.loginControls();
      return;
    }
    await expect(signIn).toHaveAttribute('href', /^(https:\/\/(m\.)?kumparan\.com)?\/login(\?|$)/);
  }

  async guestArticle() {
    if (new URL(this.page.url()).origin !== mobileOrigin) return this.guest();
    await expect(this.page.getByTestId('story-title')).toBeVisible();
    await expect(this.page.getByTestId('btn-save')).toBeHidden();
    expect(this.page.context().pages()).toHaveLength(1);
    await this.page.getByTestId('burger-menu').click();
    await this.guest();
  }

  async startGoogle() {
    await open(this.page, '/');
    if (new URL(this.page.url()).origin === mobileOrigin) {
      await this.page.getByTestId('burger-menu').click();
    }
    await this.guest();
    await (await control(this.signIn)).click();
    await expect(this.page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname === '/login');
    const google = this.page.getByRole('button', { name: 'google-colorful Google', exact: true });
    await (await control(inspected(this.page, 'GOOGLE_LOGIN', google))).click();
    console.log('Pilih akun testing dan selesaikan verifikasi Google di browser. Jangan kirim kode ke chat.');
  }

  async authenticated(timeout = 10_000) {
    const account = inspected(this.page, 'ACCOUNT_MENU');
    await expect(this.page).toHaveURL(url => isSiteOrigin(url.origin) && url.pathname !== '/login', { timeout });
    await expect(account, 'Sesi tidak aktif atau menu akun tidak terlihat').toBeVisible({ timeout });
    await expect(this.signIn).toBeHidden();
  }

  async accountMenu() {
    await (await control(inspected(this.page, 'ACCOUNT_MENU'))).click();
    await expect(inspected(this.page, 'ACCOUNT_INFO')).toBeVisible();
  }

  async logout() {
    await this.accountMenu();
    await (await control(inspected(this.page, 'LOGOUT'))).click();
  }

  get rejected() {
    const message = this.page.getByText('Email atau Password Salah', { exact: true });
    return inspected(this.page, 'LOGIN_ERROR', message).filter({ visible: true }).first();
  }

  async loginForm() {
    await open(this.page, '/login');
    return this.loginControls();
  }

  async loginControls() {
    const field = (name: string) => this.page.getByLabel(name, { exact: true })
      .or(this.page.getByPlaceholder(name, { exact: true }));
    const email = await control(inspected(this.page, 'LOGIN_EMAIL', field('Email')));
    const password = await control(inspected(this.page, 'LOGIN_PASSWORD', field('Password')));
    const button = this.page.getByRole('button', { name: 'Masuk', exact: true });
    const submit = await control(inspected(this.page, 'LOGIN_SUBMIT', button));
    return { email, password, submit };
  }

  async fieldMessageVisible(field: Locator, text: string) {
    const group = field.locator('xpath=ancestor::*[count(.//input[not(@type="hidden")])=1][last()]');
    const message = group.getByText(text, { exact: true });
    return await message.filter({ visible: true }).count() > 0;
  }

  async hasEmailFormatError(email: Locator) {
    const invalid = await email.evaluate((input: HTMLInputElement) =>
      input.validity.typeMismatch && input.validationMessage.length > 0 ||
      input.getAttribute('aria-invalid') === 'true' && !!input.ariaDescribedByElements?.some(
        element => element.getClientRects().length && element.textContent?.trim()
      )
    );
    return invalid || this.fieldMessageVisible(email, 'Format email salah');
  }

  async hasEmptyFieldError(field: Locator) {
    const nativeInvalid = await field.evaluate((input: HTMLInputElement) =>
      input.validity.valueMissing || input.getAttribute('aria-invalid') === 'true'
    );
    return nativeInvalid || this.fieldMessageVisible(field, 'Tidak boleh kosong');
  }

  async checkEmptyField(field: Locator, name: string) {
    await field.focus();
    await field.clear();
    await field.blur();
    await expect(field).toHaveValue('');
    await expect.poll(() => this.hasEmptyFieldError(field), {
      message: `Validasi field kosong belum terdeteksi pada ${name}`,
    }).toBe(true);
  }
}
