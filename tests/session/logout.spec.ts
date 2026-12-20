import { authenticated as test } from '../fixtures/kumparan.fixture';
import { open, refresh } from '../helpers/navigation';
import { statePath } from '../helpers/state';
import { unlinkSync } from 'node:fs';

test('TC03 Logout menggunakan akun yang sedang aktif', async ({ page, auth }, info) => {
  await open(page, '/');
  await auth.authenticated();
  await auth.logout();
  await auth.guest();
  await refresh(page);
  await auth.guest();
  unlinkSync(statePath(info.project.name));
});
