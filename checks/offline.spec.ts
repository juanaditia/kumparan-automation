import { test, expect } from '@playwright/test';
import { acceptedReportInput, attemptExtraCharacter, validCounter } from '../tests/helpers/boundary';
import { articleURL, checkAccess, mobileOrigin, open, origin } from '../tests/helpers/navigation';
import { kumparanState } from '../tests/helpers/state';
import { isDestination, referencesArticle } from '../tests/helpers/share';
import { article } from '../tests/data/article';
import { AuthPage } from '../tests/pages/auth.page';
import { missingLocators } from '../tests/data/locators';
import { inspected } from '../tests/helpers/ui';

test('Offline • kontrol login pada HTML sintetis', async ({ page }) => {
  await page.setContent(`<label>Email<input type="email"></label>
    <input type="password" placeholder="Password">
    <button disabled>Masuk</button><p>Email atau Password Salah</p>`);
  const auth = new AuthPage(page);
  const { email, password, submit } = await auth.loginControls();
  await email.fill('test@');
  await expect(email).toHaveValue('test@');
  await expect(password).toHaveValue('');
  await expect(submit).toBeDisabled();
  await expect(auth.rejected).toBeVisible();
  expect(page.url()).toBe('about:blank');
});

test('Offline • TC04 menerima satu atau dua pesan aktif dan mengabaikan salinan tersembunyi', async ({ page }) => {
  const auth = new AuthPage(page);
  await page.setContent('<p hidden>Email atau Password Salah</p>');
  await expect(auth.rejected).toBeHidden();
  for (const count of [1, 2]) {
    await page.setContent('<p hidden>Email atau Password Salah</p>' +
      '<p>Email atau Password Salah</p>'.repeat(count));
    await expect(auth.rejected).toBeVisible();
    await expect(auth.rejected).toHaveText('Email atau Password Salah');
  }
});

test('Offline • TC05 membedakan pesan format email dari validasi kosong', async ({ page }) => {
  await page.setContent(`<div><input placeholder="Email"><span>Format email salah</span></div>
    <div><input type="password" placeholder="Password"></div><button disabled>Masuk</button>`);
  const auth = new AuthPage(page);
  const { email } = await auth.loginControls();
  await email.fill('test@');
  await email.blur();
  expect(await auth.hasEmailFormatError(email)).toBe(true);
  expect(await auth.hasEmptyFieldError(email)).toBe(false);
});

test('Offline • TC06 memeriksa validasi kosong pada kedua field', async ({ page }) => {
  await page.setContent(`<label>Email<input type="email" required></label>
    <input type="password" placeholder="Password" aria-invalid="true">
    <button disabled>Masuk</button>`);
  const auth = new AuthPage(page);
  const { email, password, submit } = await auth.loginControls();
  await auth.checkEmptyField(email, 'Email');
  await auth.checkEmptyField(password, 'Password');
  await expect(submit).toBeDisabled();
});

test('Offline • TC06 memisahkan pesan custom Email dan Password dengan href Masuk kosong', async ({ page }) => {
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: `<nav aria-label="user menu"><a href="">Masuk</a></nav>
      <main><div><div><input placeholder="Email"></div><span>Tidak boleh kosong</span></div>
      <div><div><input placeholder="Password" type="password"></div><span hidden>Tidak boleh kosong</span></div>
      <button disabled>Masuk</button></main>`,
  }));
  await page.goto(origin + '/login');
  const auth = new AuthPage(page);
  const { email, password, submit } = await auth.loginControls();
  await auth.checkEmptyField(email, 'Email');
  expect(await auth.hasEmptyFieldError(password)).toBe(false);
  await password.evaluate(input => input.addEventListener('blur', () => {
    input.parentElement!.nextElementSibling!.removeAttribute('hidden');
  }));
  await auth.checkEmptyField(password, 'Password');
  await expect(submit).toBeDisabled();
  await auth.guest();
});

test('Offline • guest Mobile di halaman login tanpa link Masuk', async ({ page }) => {
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: '<input placeholder="Email"><input type="password" placeholder="Password"><button disabled>Masuk</button>',
  }));
  await open(page, mobileOrigin + '/login');
  await new AuthPage(page).guest();
});

test('Offline • referensi Desktop dibatasi pada panel dan tidak diwariskan ke Mobile', async ({ page }) => {
  await page.setContent(`<button>close</button><button>Laporkan</button>
    <section><textarea placeholder="Tulis Komentar"></textarea>
    <button disabled>submit</button><button>close</button></section>
    <form><label><input type="radio" name="reason">Spam, Komersial, atau Iklan</label>
    <label><input type="radio" name="reason">Lainnya</label>
    <input placeholder="Tulis alasan anda..."><button disabled>Laporkan</button>
    <button>Batal</button></form><span>Facebook</span><span>X</span>`);
  const panel = page.locator('section');
  const form = page.locator('form');
  await expect(inspected(panel, 'COMMENT_INPUT')).toBeEditable();
  await expect(inspected(panel, 'COMMENT_SUBMIT')).toBeDisabled();
  await expect(inspected(panel, 'COMMENT_CLOSE')).toHaveCount(1);
  await expect(inspected(form, 'REPORT_SPAM')).not.toBeChecked();
  await expect(inspected(form, 'REPORT_OTHER')).not.toBeChecked();
  await expect(inspected(form, 'REPORT_INPUT')).toBeEditable();
  await expect(inspected(form, 'REPORT_SUBMIT')).toBeDisabled();
  await expect(inspected(form, 'REPORT_CANCEL')).toBeVisible();
  await expect(inspected(page, 'SHARE_FACEBOOK')).toBeVisible();
  await expect(inspected(page, 'SHARE_X')).toBeVisible();
  expect(missingLocators('TC20', false)).not.toContain('REPORT_INPUT');
  expect(missingLocators('TC20', true)).toContain('REPORT_INPUT');
});

test('Offline • HTTP 403 dan 429 menghentikan navigasi termasuk pada kasus 404', () => {
  const response = (status: number) => ({ status: () => status, ok: () => status === 200 });
  for (const code of [403, 429]) {
    expect(() => checkAccess(response(code), true)).toThrow(`BLOCKED HTTP ${code}`);
  }
  expect(() => checkAccess(response(404))).toThrow();
  checkAccess(response(404), true);
  checkAccess(response(200));
});

test('Offline • state tidak menyertakan domain Google atau domain mirip', async ({ context }) => {
  const domains = ['.kumparan.com', 'kumparan.com', 'accounts.google.com', 'notkumparan.com'];
  await context.addCookies(domains.map((domain, i) => ({
    domain, name: 'dummy' + i, value: 'dummy', path: '/',
  })));
  const state = await context.storageState();
  state.origins = [origin, mobileOrigin, 'https://accounts.google.com'].map(origin => ({ origin, localStorage: [] }));
  const filtered = kumparanState(state);
  expect(filtered.cookies.map(c => c.name).sort()).toEqual(['dummy0', 'dummy1']);
  expect(filtered.origins.map(o => o.origin)).toEqual([origin, mobileOrigin]);
});

test('Offline • cek tujuan, URL clipboard dan identitas artikel', () => {
  const link = origin + article.path;
  expect(articleURL(link).pathname).toBe(article.path);
  expect(articleURL(mobileOrigin + article.path).pathname).toBe(article.path);
  expect(() => articleURL('https://m.kumparan.com.example.org' + article.path)).toThrow();
  expect(() => articleURL('https://example.org' + article.path)).toThrow();
  expect(() => articleURL('bukan URL')).toThrow();
  const share = new URL('https://api.whatsapp.com/');
  share.searchParams.set('text', 'Test ' + link);
  expect(isDestination(share, 'WhatsApp')).toBe(true);
  expect(isDestination(new URL('https://notfacebook.com'), 'Facebook')).toBe(false);
  expect(isDestination(new URL('https://x.com'), 'X')).toBe(true);
  expect(referencesArticle(share)).toBe(true);
  share.searchParams.set('text', link + '-lain');
  expect(referencesArticle(share)).toBe(false);
});

test('Offline • batas 80 dan counter laporan', () => {
  for (const size of [0, 79, 80]) {
    expect(acceptedReportInput('a'.repeat(size), size)).toBe(true);
    expect(validCounter(`${size}/80`, size)).toBe(true);
  }
  expect(acceptedReportInput('a'.repeat(81), 81)).toBe(false);
  expect(acceptedReportInput('a'.repeat(80), 81)).toBe(true);
  expect(acceptedReportInput('', 81)).toBe(false);
  expect(acceptedReportInput('a'.repeat(79) + 'b', 81)).toBe(false);
  expect(acceptedReportInput('a'.repeat(79), 80)).toBe(false);
  expect(validCounter('79/80', 80)).toBe(false);
  expect(validCounter('80/81', 80)).toBe(false);
  expect(validCounter('81/80', 81)).toBe(false);
});

test('Offline • TC20 mendeteksi input tanpa pembatas dan mempertahankan 80 karakter pada field terbatas', async ({ page }) => {
  await page.setContent('<textarea maxlength="80"></textarea><textarea></textarea>');
  const limited = page.locator('textarea').first();
  const unlimited = page.locator('textarea').last();
  for (const field of [limited, unlimited]) {
    await field.fill('a'.repeat(79));
    await field.press('End');
    await field.press('a');
    await expect(field).toHaveValue('a'.repeat(80));
  }
  await attemptExtraCharacter(limited);
  await expect(attemptExtraCharacter(unlimited)).rejects.toThrow('Karakter ke-81');
  await expect(unlimited).toHaveValue('a'.repeat(80) + 'b');
});
