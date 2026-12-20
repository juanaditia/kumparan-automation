import { expect, test } from '@playwright/test';
import { pastikanKesalahanGraphQL, pastikanBerhasil, kirimGraphQL } from './graphql';

const kueriPengguna = `
  query GetUser($id: ID!) {
    user(id: $id) { id username email }
  }
`;

test('API01 - Mengambil data pengguna berdasarkan ID', async ({ request }) => {
  const hasil = await kirimGraphQL(request, kueriPengguna, { id: '1' });

  pastikanBerhasil(hasil, {
    user: { id: '1', username: 'Bret', email: 'Sincere@april.biz' },
  });
});

test('API02 - Mengambil artikel beserta penulisnya', async ({ request }) => {
  const kueri = `
    query GetPost($id: ID!) {
      post(id: $id) { id title user { id username } }
    }
  `;
  const hasil = await kirimGraphQL(request, kueri, { id: '11' });

  pastikanBerhasil(hasil, {
    post: { id: '11', title: expect.stringMatching(/\S/), user: { id: '2', username: 'Antonette' } },
  });
});

test('API03 - Mengambil halaman kedua daftar artikel', async ({ request }) => {
  const kueri = `
    query GetPosts($options: PageQueryOptions) {
      posts(options: $options) { data { id } meta { totalCount } }
    }
  `;
  const hasil = await kirimGraphQL(request, kueri, { options: { paginate: { page: 2, limit: 3 } } });

  pastikanBerhasil(hasil, {
    posts: { data: [{ id: '4' }, { id: '5' }, { id: '6' }], meta: { totalCount: 100 } },
  });
});

test('API04 - Mengambil foto beserta albumnya', async ({ request }) => {
  const kueri = `
    query GetPhoto($id: ID!) {
      photo(id: $id) { id title album { id title } }
    }
  `;
  const hasil = await kirimGraphQL(request, kueri, { id: '51' });

  pastikanBerhasil(hasil, {
    photo: {
      id: '51',
      title: expect.stringMatching(/\S/),
      album: { id: '2', title: expect.stringMatching(/\S/) },
    },
  });
});

test('API05 - Mengambil tugas yang sudah selesai', async ({ request }) => {
  const kueri = `
    query GetTodo($id: ID!) {
      todo(id: $id) { id title completed }
    }
  `;
  const hasil = await kirimGraphQL(request, kueri, { id: '4' });

  pastikanBerhasil(hasil, {
    todo: { id: '4', title: 'et porro tempora', completed: true },
  });
});

test('API06 - Menolak nilai boolean sebagai ID pengguna', async ({ request }) => {
  const hasil = await kirimGraphQL(request, kueriPengguna, { id: true });

  pastikanKesalahanGraphQL(hasil, 'BAD_USER_INPUT', /\$id.*ID cannot represent value: true/);
});

test('API07 - Menolak field yang tidak ada dalam skema User', async ({ request }) => {
  const kueri = `
    query GetInvalidUserField($id: ID!) {
      user(id: $id) { id unknownField }
    }
  `;
  const hasil = await kirimGraphQL(request, kueri, { id: '1' }, 400);

  pastikanKesalahanGraphQL(hasil, 'GRAPHQL_VALIDATION_FAILED', /Cannot query field "unknownField" on type "User"/);
});

test('API08 - Menyimulasikan pembuatan artikel dengan data dummy', async ({ request }) => {
  const mutasi = `
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) { id title body }
    }
  `;
  const artikel = { title: 'Artikel Testing', body: 'Konten dummy untuk pengujian GraphQL.' };
  const hasil = await kirimGraphQL(request, mutasi, { input: artikel });

  pastikanBerhasil(hasil, {
    createPost: { id: expect.stringMatching(/^[1-9]\d*$/), ...artikel },
  });
});
