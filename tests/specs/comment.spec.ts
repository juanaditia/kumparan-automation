import { authenticated, guest, expect } from '../fixtures/kumparan.fixture';
import type { ArticlePage } from '../pages/article.page';
import { closeBackdrop, control, inspected } from '../helpers/ui';

const text = 'Artikel ini informatif.';

async function openComments(article: ArticlePage) {
  const { page } = article;
  await article.icon('message-circle');
  const panel = inspected(page, 'COMMENT_PANEL');
  await expect(panel).toBeVisible();
  const input = inspected(panel, 'COMMENT_INPUT');
  const submit = inspected(panel, 'COMMENT_SUBMIT');
  const close = async () => {
    if (await input.isVisible() && await input.isEditable()) {
      await input.clear();
      await expect(input).toHaveValue('');
    }
    const penutup = await control(inspected(page, 'COMMENT_CLOSE'));
    if (guest.info().project.use.isMobile) await closeBackdrop(penutup);
    else await penutup.click();
    await expect(panel).toBeHidden();
  };
  return { input, submit, close };
}

authenticated('TC15 Mengisi komentar menggunakan input yang valid @authenticated', async ({ article }) => {
  const { input, submit, close } = await openComments(article);
  await input.fill(text);
  await expect(input).toHaveValue(text);
  await expect(submit).toBeEnabled();
  await input.clear();
  await expect(input).toHaveValue('');
  await close();
});

guest('TC16 Mengisi komentar sebagai guest user @guest @ci-safe', async ({ page, article, auth }) => {
  const { input, submit, close } = await openComments(article);
  const prompt = inspected(page, 'COMMENT_LOGIN');
  await expect(input.or(prompt).filter({ visible: true }).first()).toBeVisible();
  if (!(await prompt.isVisible())) {
    await expect(input).toHaveValue('');
    await expect(submit).toBeDisabled();
    if (await input.isEnabled()) await input.click();
    if (await input.isVisible() && await input.isEditable() && !(await prompt.isVisible())) {
      await input.fill(text);
      await expect(input).toHaveValue(text);
      await expect(submit).toBeVisible();
      const enabled = await submit.isEnabled();
      guest.info().annotations.push({ type: 'guest-submit', description: enabled ? 'enabled' : 'disabled' });
    } else {
      await expect(prompt).toBeVisible();
    }
  } else {
    await expect(prompt).toBeVisible();
  }
  await close();
  await auth.guestArticle();
});

authenticated('TC17 Memastikan komentar kosong tidak dapat dikirim @authenticated', async ({ article }) => {
  const { input, submit, close } = await openComments(article);
  await expect(input).toHaveValue('');
  await expect(submit).toBeDisabled();
  await close();
});
