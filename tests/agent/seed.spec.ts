import { test } from '../fixtures/kumparan.fixture';
import { bukaLogin } from './login';

test('seed', async ({ page }) => {
  await bukaLogin(page);
});
