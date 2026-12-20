import { test, expect } from '@playwright/test';
import { acceptedReportInput, attemptExtraCharacter, validCounter } from '../tests/helpers/boundary';
import { articleURL, checkAccess, mobileOrigin, open, origin } from '../tests/helpers/navigation';
import { kumparanState } from '../tests/helpers/state';
import { isDestination, referencesArticle } from '../tests/helpers/share';
import { article } from '../tests/data/article';
import { AuthPage } from '../tests/pages/auth.page';
import { missingLocators } from '../tests/data/locators';
import { closeBackdrop, inspected } from '../tests/helpers/ui';
import { assessResponse, googleSignInBlocked, monitorAccess } from '../tests/helpers/access';
import { ArticlePage } from '../tests/pages/article.page';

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
    <section><div data-qa-id="input-comment"><textarea placeholder="Tulis komentar..."></textarea></div>
    <button disabled data-qa-id="btn-send-comment">submit</button><button data-qa-id="btn-close-modal">close</button></section>
    <form><label><input type="radio" name="reason">Spam, Komersial, atau Iklan</label>
    <label><input type="radio" name="reason">Lainnya</label>
    <input placeholder="Tulis alasan anda..."><button data-qa-id="btn-report" disabled>Laporkan</button>
    <button data-qa-id="btn-cancel">Batal</button></form><span>Facebook</span><span>X</span>`);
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

test('Offline • TC07 dan TC09 membedakan isi artikel dan halaman tidak ditemukan', async ({ page }) => {
  await page.setContent(`<p data-qa-id="story-paragraph"></p>
    <p data-qa-id="story-paragraph">Paragraf pertama.</p>
    <p data-qa-id="story-paragraph">Paragraf berikutnya.</p>`);
  await expect(inspected(page, 'ARTICLE_BODY')).toHaveText('Paragraf pertama.');
  await expect(inspected(page, 'NOT_FOUND')).toHaveCount(0);
  await page.setContent('<span>Maaf, halaman tidak ditemukan</span>');
  await expect(inspected(page, 'NOT_FOUND')).toBeVisible();
  await expect(inspected(page, 'ARTICLE_BODY')).toHaveCount(0);
});

test('Offline • TC14 menutup popup tanpa memilih reaction', async ({ page }) => {
  await page.setContent(`<div style="position:fixed;inset:0" onclick="if(event.target===this)this.remove()">
    <div data-qa-id="reaction-popup-container" style="margin:100px">
      ${'<button onclick="document.title=1">Pilihan</button>'.repeat(6)}
    </div></div>`);
  const options = inspected(page, 'REACTION_OPTIONS');
  await expect(options).toHaveCount(6);
  await closeBackdrop(inspected(page, 'REACTION_CLOSE'));
  await expect(options).toHaveCount(0);
  await expect(page).toHaveTitle('');
});

test('Offline • TC16 membersihkan draf dan menutup panel tanpa mengirim komentar', async ({ page }) => {
  await page.setContent(`<div><button data-qa-id="btn-close-modal" onclick="this.parentElement.remove()">Tutup</button>
    <div data-qa-id="comment-modal"><div data-qa-id="input-comment">
      <textarea oninput="this.nextElementSibling.disabled=!this.value"></textarea>
      <button disabled data-qa-id="btn-send-comment" onclick="document.title=1">Kirim</button>
    </div></div></div>`);
  const panel = inspected(page, 'COMMENT_PANEL');
  const input = inspected(panel, 'COMMENT_INPUT');
  const submit = inspected(panel, 'COMMENT_SUBMIT');
  await expect(submit).toBeDisabled();
  await input.fill('Artikel ini informatif.');
  await expect(submit).toBeEnabled();
  await input.clear();
  await expect(input).toHaveValue('');
  await inspected(page, 'COMMENT_CLOSE').click();
  await expect(panel).toBeHidden();
  await expect(page).toHaveTitle('');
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

test('Offline • TC01 membedakan penolakan Google dari login dan verifikasi manual', () => {
  for (const path of ['/signin/rejected', '/denied', '/signin/oauth2error']) {
    expect(googleSignInBlocked(new URL(path, 'https://accounts.google.com'))).toBe(true);
  }
  for (const path of ['/signin', '/signin/challenge', '/signin?next=/rejected']) {
    expect(googleSignInBlocked(new URL(path, 'https://accounts.google.com'))).toBe(false);
  }
  expect(googleSignInBlocked(new URL('https://accounts.google.com.example.invalid/rejected'))).toBe(false);
});

test('Offline • Guard membedakan aplikasi, media pasif dan pembatasan akses', () => {
  const video = new URL('https://media.googlevideo.com/videoplayback?token=rahasia');
  const media = assessResponse(video, 403, 'media', false, {}, 'GET');
  expect(media?.type).toBe('external-resource');
  expect(media?.description).not.toContain('rahasia');
  expect(assessResponse(video, 200, 'media', false, {}, 'GET')).toBeUndefined();

  for (const host of ['kumparan.com', 'm.kumparan.com', 'api.kumparan.com']) {
    for (const status of [403, 429]) {
      const event = assessResponse(new URL('https://' + host), status, 'fetch', false, {}, 'GET');
      expect(event?.type).toBe('blocked');
      expect(event?.description).toContain('Kumparan');
    }
  }
  for (const url of ['https://googlevideo.com.example.org/videoplayback',
    'https://notgooglevideo.com/videoplayback', 'https://media.googlevideo.com/watch']) {
    expect(assessResponse(new URL(url), 403, 'media', false, {}, 'GET')?.type).toBe('blocked');
  }
  expect(assessResponse(video, 429, 'media', false, {}, 'GET')?.type).toBe('blocked');
  expect(assessResponse(video, 403, 'document', true, {}, 'GET')?.type).toBe('blocked');
  expect(assessResponse(video, 403, 'xhr', false, {}, 'GET')?.type).toBe('blocked');
  expect(assessResponse(video, 403, 'media', false, {}, 'POST')?.type).toBe('blocked');
  expect(assessResponse(video, 200, 'document', true, { 'cf-mitigated': 'challenge' }, 'GET')?.type).toBe('blocked');
  for (const key of ['retry-after', 'www-authenticate', 'cf-mitigated', 'content-type']) {
    const value = key === 'content-type' ? 'text/html' : 'challenge';
    expect(assessResponse(video, 403, 'media', false, { [key]: value }, 'GET')?.type).toBe('blocked');
  }
});

test('Offline • Guard tetap memeriksa respons dokumen pada tab lain', async ({ page, context }) => {
  const events: string[] = [];
  monitorAccess(context, 'TC11', event => events.push(event.type + ' ' + event.description));
  await context.route('**/*', route => route.fulfill({
    status: route.request().url().includes('/ditolak') ? 403 : 200,
    contentType: 'text/html',
    body: '<p>Simulasi lokal</p>',
  }));
  await page.goto('https://utama.invalid/');
  const tab = await context.newPage();
  expect(events).toEqual([]);
  await tab.goto('https://tujuan.invalid/ditolak?token=rahasia');
  expect(events).toEqual(['blocked HTTP 403 pihak ketiga (tujuan.invalid, document)']);
});

test('Offline • Guard menangkap verifikasi keamanan tanpa klik lanjutan', async ({ page, context }) => {
  const events: string[] = [];
  monitorAccess(context, 'TC19', event => events.push(event.type));
  await page.setContent('<h1>Verify you are human</h1>');
  await expect.poll(() => events).toContain('blocked');
});

test('Offline • TC19 memeriksa label yang terlihat dan status radio berukuran nol', async ({ page }) => {
  await page.setContent(`<section>
    <label data-qa-id="radio-btn-option-report-0">
      <input type="radio" name="reason" style="position:absolute;width:0;height:0;opacity:0">Spam
    </label>
    <label data-qa-id="radio-btn-option-report-1">
      <input type="radio" name="reason" style="position:absolute;width:0;height:0;opacity:0">Lainnya
    </label>
    <button data-qa-id="btn-report" disabled>Laporkan</button>
    <button data-qa-id="btn-cancel">Batal</button>
  </section>`);
  const form = inspected(page, 'REPORT_FORM');
  await expect(form.getByRole('radio').first()).toBeHidden();
  await new ArticlePage(page).checkUnselectedReport(form);
});

test('Offline • TC19 Batal kembali ke artikel yang sama pada rute Mobile /full', async ({ page }) => {
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: `<section>
      <label data-qa-id="radio-btn-option-report-0"><input type="radio">Spam</label>
      <button data-qa-id="btn-report" disabled>Laporkan</button>
      <button data-qa-id="btn-cancel" onclick="history.replaceState(null, '', '${article.path}/full');
        this.parentElement.remove(); document.querySelector('article').hidden=false">Batal</button>
      </section><article hidden><h1>${article.title}</h1><p>Isi artikel.</p></article>`,
  }));
  await page.goto(mobileOrigin + '/report/story/' + article.path.split('/').at(-1));
  await new ArticlePage(page).cancelReport();
  await expect(page).toHaveURL(mobileOrigin + article.path + '/full');
});

test('Offline • TC19 menghentikan alur bila muncul tab tambahan', async ({ page, context }) => {
  const events: string[] = [];
  monitorAccess(context, 'TC19', event => events.push(event.description));
  await page.setContent('<button onclick="window.open()">Buka tab lokal</button>');
  await page.getByRole('button').click();
  await expect.poll(() => events).toContainEqual(expect.stringContaining('Tab tak terduga'));
});

test('Offline • TC19 menolak tautan luar, artikel lain dan target tab baru sebelum klik', async ({ page }) => {
  const path = '/report/story/' + article.path.split('/').at(-1);
  for (const [href, target] of [['https://example.invalid/watch', ''], [origin + '/report/story/lain', ''],
    [origin + path, '_blank']]) {
    await page.setContent(`<div data-qa-id="story-footer-view">
      <a href="${href}" target="${target}" onclick="document.title='klik';return false">Laporkan tulisan</a>
    </div>`);
    const pesan = target ? 'Laporan harus dibuka di tab artikel' : 'Tautan harus menuju laporan artikel';
    await expect(new ArticlePage(page).openReport()).rejects.toThrow(pesan);
    await expect(page).toHaveTitle('');
  }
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
