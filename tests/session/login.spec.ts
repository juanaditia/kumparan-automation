import { guest as test } from '../fixtures/kumparan.fixture';
import { saveState } from '../helpers/state';
import type { AuthPage } from '../pages/auth.page';

test.use({ headless: false });
test.describe.configure({ timeout: 330_000 });

async function verifyAndSave(auth: AuthPage, project: string) {
  await auth.authenticated(300_000);
  await auth.accountMenu();
  await saveState(auth.page.context(), project);
}

test('TC01 Login menggunakan akun Google yang valid @partial', async ({ auth }, info) => {
  await auth.startGoogle();
  await verifyAndSave(auth, info.project.name);
});

test('setup-email Persiapan sesi manual dengan akun Kumparan', async ({ auth }, info) => {
  await auth.loginForm();
  console.log('Masuk secara manual di browser. Hentikan jika muncul CAPTCHA atau pembatasan akses.');
  await verifyAndSave(auth, info.project.name);
});
