import { expect, type Locator } from '@playwright/test';

export const maxReportLength = 80;

export function acceptedReportInput(value: string, size: number) {
  return value === 'a'.repeat(Math.min(size, maxReportLength));
}

export function validCounter(text: string, length: number) {
  const numbers = text.match(/\d+/g)?.map(Number) ?? [];
  return length <= maxReportLength && numbers.length === 2 &&
    numbers[0] === length && numbers[1] === maxReportLength;
}

export async function attemptExtraCharacter(input: Locator) {
  const before = 'a'.repeat(maxReportLength);
  await expect(input).toHaveValue(before);
  await expect(input).toBeEditable();
  await input.press('End');
  await input.press('b');
  await input.blur();
  expect(await input.inputValue(), 'Karakter ke-81 harus ditolak tanpa merusak 80 karakter awal').toBe(before);
}
