# Playwright Test Agents untuk pengguna tamu

Jalankan Codex dari direktori utama proyek. Berikan instruksi umum dan bagian Planner kepada `playwright_test_planner`. Setelah rencana tersimpan, berikan instruksi umum dan bagian Generator kepada `playwright_test_generator`.

## TC05 — Validasi email

Gunakan konfigurasi `playwright.agent.config.ts`, seed `tests/agent/seed.spec.ts` dan satu worker tanpa retry. Gunakan sesi tamu baru tanpa kredensial. Batasi interaksi pada halaman login. Jangan klik Masuk atau Google, mengirim formulir, atau mengubah data akun. Jika muncul HTTP 403, HTTP 429, atau verifikasi keamanan, hentikan akses dan laporkan kendala. Jangan mencoba lagi.

### Planner

Jalankan `planner_setup_page` untuk Desktop Chromium. Eksplorasi TC05 di halaman login Kumparan. Periksa atribut `data-qa-id` dan nama aksesibel untuk Email dan Masuk. Isi Email dengan `test@`, pindahkan fokus, lalu amati pesan validasi, status tombol Masuk dan URL. Gunakan `planner_save_plan` untuk menyimpan rencana berbahasa Indonesia di `specs/tc05.md`. Bedakan hasil observasi dari ekspektasi untuk Desktop dan Mobile Web.

### Generator

Baca `specs/tc05.md`. Jalankan `generator_setup_page` untuk Mobile Chromium. Ulangi langkah TC05 dan periksa hasilnya pada tampilan mobile. Gunakan `generator_read_log` lalu `generator_write_test` untuk menghasilkan satu tes TypeScript di `tests/agent/format-email.spec.ts` yang dapat dijalankan pada kedua project. Gunakan fungsi `bukaLogin` yang sama dengan seed. Prioritaskan `data-qa-id` yang unik dan stabil, lalu locator semantik yang teramati. Gunakan assertion Playwright untuk pesan kesalahan, tombol Masuk yang nonaktif, dan halaman login yang tetap terbuka. Pertahankan ID TC05, gunakan judul bahasa Indonesia, dan hindari jeda tetap serta komentar yang tidak diperlukan.

## TC07 dan TC14 — Artikel untuk tamu

Gunakan `playwright.agent.config.ts`, seed `tests/agent/artikel.seed.spec.ts` dan sesi tamu kosong. Jalankan satu worker tanpa retry. Hentikan alur saat muncul tab yang tidak diharapkan, HTTP 403/429 atau verifikasi keamanan. Jangan berinteraksi dengan iklan, tautan eksternal, login, pilihan reaction atau tombol kirim.

### Planner

Panggil `planner_setup_page` pada Desktop Chromium. Periksa kartu Beranda dan target tautan artikel kumparannews sebelum klik. Bandingkan judul kartu dengan isi halaman artikel dan periksa status tamu. Untuk TC14, buka panel reaction pada artikel internal. Periksa enam opsi tanpa memilih, lalu tutup hanya melalui latar kosong yang aman. Simpan dua skenario independen untuk Desktop dan Mobile melalui `planner_save_plan` di `specs/artikel.md`. Pisahkan hasil eksplorasi dari ekspektasi.

### Generator

Baca `specs/artikel.md`. Untuk tiap skenario jalankan `generator_setup_page` di Mobile Chromium. Pada TC07 verifikasi tujuan tautan dan klik judul. Pada TC14 gunakan artikel referensi dan periksa panel tanpa memilih reaction. Gunakan `generator_read_log` lalu `generator_write_test` untuk menghasilkan `tests/agent/navigasi-artikel.spec.ts` dan `tests/agent/reaction.spec.ts`. Gunakan fixture bersama di `tests/fixtures/kumparan.fixture.ts`, locator teramati dan assertion yang berlaku pada kedua project.
