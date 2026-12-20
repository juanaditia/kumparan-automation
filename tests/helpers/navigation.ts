import { expect, type Page, type Response } from '@playwright/test';

export const origin = 'https://kumparan.com';
export const mobileOrigin = 'https://m.kumparan.com';

export function isSiteOrigin(value: string) {
  return value === origin || value === mobileOrigin;
}

export function articleURL(value: string): URL {
  if (!URL.canParse(value)) throw new Error('Clipboard tidak berisi URL.');
  const url = new URL(value);
  if (!isSiteOrigin(url.origin) || url.username || url.password || url.pathname === '/') {
    throw new Error('Diperlukan URL artikel HTTPS di kumparan.com.');
  }
  return url;
}

export function checkAccess(response: Pick<Response, 'status' | 'ok'> | null, allow404 = false) {
  if (!response) throw new Error('Navigasi tidak menghasilkan respons.');
  const status = response.status();
  if (status === 403 || status === 429) {
    throw new Error(`BLOCKED HTTP ${status}. Hentikan run dan tunggu pemulihan akses.`);
  }
  if (allow404 && status === 404) return;
  expect(response.ok(), `Navigasi gagal (HTTP ${status})`).toBe(true);
}

export async function open(page: Page, path: string, allow404 = false) {
  const url = new URL(path, origin);
  if (!isSiteOrigin(url.origin) || url.username || url.password) throw new Error('Tujuan bukan Kumparan.');
  checkAccess(await page.goto(url.href, { waitUntil: 'domcontentloaded' }), allow404);
  await expect(page).toHaveURL(url => isSiteOrigin(url.origin));
}

export async function refresh(page: Page) {
  checkAccess(await page.reload({ waitUntil: 'domcontentloaded' }));
}
