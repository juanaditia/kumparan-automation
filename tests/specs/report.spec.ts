import { authenticated, guest, expect } from '../fixtures/kumparan.fixture';
import { article as reference } from '../data/article';
import { control, inspected } from '../helpers/ui';
import { attemptExtraCharacter, maxReportLength, validCounter } from '../helpers/boundary';

authenticated('TC18 Memilih alasan pelaporan artikel sebagai user yang sudah login @authenticated', async ({ article }) => {
  const form = await article.openReport();
  await expect(inspected(form, 'REPORT_TITLE')).toHaveText(reference.title);
  const reason = await control(inspected(form, 'REPORT_SPAM'));
  await reason.check();
  await expect(reason).toBeChecked();
  await expect(inspected(form, 'REPORT_SUBMIT')).toBeEnabled();
  await article.cancelReport();
});

guest('TC19 Membuka form pelaporan tanpa memilih alasan sebagai guest user @guest @ci-safe', async ({ article, auth }) => {
  const form = await article.openReport();
  await article.checkUnselectedReport(form);
  await article.cancelReport();
  await auth.guestArticle();
});

authenticated('TC20 Memvalidasi batas karakter pada alasan pelaporan Lainnya @authenticated', async ({ article }) => {
  const form = await article.openReport();
  const other = await control(inspected(form, 'REPORT_OTHER'));
  await other.check();
  await expect(other).toBeChecked();
  const input = inspected(form, 'REPORT_INPUT');
  const counter = inspected(form, 'REPORT_COUNTER');
  const submit = inspected(form, 'REPORT_SUBMIT');
  await expect(counter).toBeVisible();

  for (const size of [0, 79, 80, 81]) {
    await authenticated.step(`${size} karakter`, async () => {
      if (size === 0) await input.clear();
      if (size === 79) await input.fill('a'.repeat(size));
      if (size === 80) {
        await input.press('End');
        await input.press('a');
      }
      if (size === 81) await attemptExtraCharacter(input);
      const accepted = Math.min(size, maxReportLength);
      const expected = 'a'.repeat(accepted);
      await expect(input).toHaveValue(expected);
      if (!accepted) await expect(submit).toBeDisabled();
      else await expect(submit).toBeEnabled();
      await expect.poll(async () => validCounter(await counter.innerText(), accepted)).toBe(true);
      expect(await input.inputValue()).toBe(expected);
    });
  }
  await input.clear();
  await article.cancelReport();
});
