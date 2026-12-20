import { guest as test } from '../fixtures/kumparan.fixture';
import { saveState } from '../helpers/state';

test('TC01 Login menggunakan akun Google yang valid @partial', async ({ page, auth }, info) => {
  test.setTimeout(330_000);
  await auth.startGoogle();
  await auth.authenticated(300_000);
  await auth.accountMenu();
  await saveState(page.context(), info.project.name);
});
