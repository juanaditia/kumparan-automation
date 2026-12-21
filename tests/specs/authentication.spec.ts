import { authenticated, guest, expect } from '../fixtures/kumparan.fixture';
import { open, refresh } from '../helpers/navigation';

authenticated('TC02 Memastikan session user tetap aktif setelah refresh halaman @authenticated', async ({ page, auth }) => {
  await open(page, '/');
  await auth.authenticated();
  await refresh(page);
  await auth.authenticated();
});

guest.use({ trace: 'off', screenshot: 'off' });
guest.describe('Validasi akun tidak valid', () => {
  guest('TC04 Login menggunakan akun tidak valid @partial', async ({ auth }) => {
    if (process.env.CI) throw new Error('TC04 hanya untuk lokal.');
    const error = auth.rejected;
    const { email, password, submit } = await auth.loginForm();
    await email.fill('qa-negative@example.invalid');
    await email.blur();
    await password.fill('Dummy-Only-2026!');
    await password.blur();
    await expect(email).toHaveValue('qa-negative@example.invalid');
    await expect(password).not.toHaveValue('');
    await expect(error).toBeHidden();
    await expect(submit, 'Masuk harus aktif sebelum kredensial tidak valid dapat diuji').toBeEnabled();
    await submit.click();
    await expect(error, 'Periksa manual jika muncul verifikasi keamanan').toBeVisible();
    await expect(error).toHaveText('Email atau Password Salah');
    await auth.guest();
  });
});

guest('TC05 Login menggunakan format email tidak valid @guest @ci-safe', async ({ page, auth }) => {
  const { email, submit } = await auth.loginForm();
  await email.fill('test@');
  await email.blur();
  await expect.poll(() => auth.hasEmailFormatError(email), {
    message: 'Validasi format email tidak terdeteksi.',
  }).toBe(true);
  await expect(submit).toBeDisabled();
  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await auth.guest();
});

guest('TC06 Login dengan field mandatory kosong @guest @ci-safe', async ({ auth }) => {
  const { email, password, submit } = await auth.loginForm();
  await auth.checkEmptyField(email, 'Email');
  await auth.checkEmptyField(password, 'Password');
  await expect(submit).toBeDisabled();
  await auth.guest();
});
