import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectors } from '../data/locators';
import { blocked } from './blocked';

export async function control(candidate: Locator) {
  const visible = candidate.filter({ visible: true });
  await expect(visible).toHaveCount(1);
  const id = await visible.getAttribute('data-qa-id');
  if (!id) return visible;
  const byId = visible.page().getByTestId(id).filter({ visible: true });
  return (await byId.count()) === 1 ? byId : visible;
}

export async function closeBackdrop(backdrop: Locator) {
  const position = { x: 8, y: 8 };
  await expect(backdrop).toBeVisible();
  await backdrop.click({ position, trial: true });
  const clear = await backdrop.evaluate((element, offset) => {
    const box = element.getBoundingClientRect();
    return document.elementFromPoint(box.left + offset.x, box.top + offset.y) === element;
  }, position);
  if (!clear) blocked('Area penutup tertutup elemen lain. Jangan klik pilihan di dalam panel.');
  await backdrop.click({ position });
}

export function inspected(page: Page | Locator, key: string, fallback?: Locator): Locator {
  const selector = selectors(!!test.info().project.use.isMobile)[key];
  if (!selector && fallback) return fallback;
  if (!selector) blocked(`Locator belum tersedia untuk ${key}`);
  if (typeof selector === 'function') return selector(page);
  return selector.startsWith('qa:') ? page.getByTestId(selector.slice(3)) : page.locator(selector);
}
