import { expect, type APIRequestContext } from '@playwright/test';

export async function kirimGraphQL(
  request: APIRequestContext,
  query: string,
  variables: Record<string, unknown>,
  statusYangDiharapkan = 200,
) {
  const respons = await request.post('/api', {
    data: { query, variables },
    maxRedirects: 0,
  });

  expect(respons.status(), `Status HTTP harus ${statusYangDiharapkan}`).toBe(statusYangDiharapkan);
  expect(respons.headers()['content-type'], 'Respons harus berformat JSON').toContain('application/json');
  return respons.json();
}

export function pastikanBerhasil(hasil: unknown, dataYangDiharapkan: Record<string, unknown>) {
  expect(hasil, 'Respons yang berhasil tidak boleh memuat errors').not.toHaveProperty('errors');
  expect(hasil, 'Data harus sesuai dengan nilai dan struktur yang diharapkan')
    .toHaveProperty('data', dataYangDiharapkan);
}

export function pastikanKesalahanGraphQL(hasil: unknown, kode: string, polaPesan: RegExp) {
  expect(hasil, 'Permintaan yang ditolak tidak boleh mengembalikan data').not.toHaveProperty('data');
  expect(hasil, `Kode kesalahan harus ${kode} dan pesannya harus sesuai`).toMatchObject({
    errors: [{ message: expect.stringMatching(polaPesan), extensions: { code: kode } }],
  });
}
