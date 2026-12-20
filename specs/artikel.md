# Artikel Kumparan untuk tamu

## Application Overview

Jalankan tiap skenario dengan sesi tamu baru pada Desktop dan Mobile Chromium. Hentikan jika akses dibatasi, muncul verifikasi keamanan atau tab tak terduga. Saat eksplorasi Desktop, klik tautan internal membuka tab eksternal dan Beranda tetap aktif. Navigasi TC07 belum terkonfirmasi. Akses langsung ke artikel sesuai tautan memperlihatkan judul dan isi, serta enam pilihan reaction yang dapat ditutup tanpa memilih.

## Test Scenarios

### 1. Artikel untuk tamu

**Seed:** `tests/agent/artikel.seed.spec.ts`

#### 1.1. TC07 Membuka artikel melalui Beranda sebagai tamu

**File:** `tests/agent/navigasi-artikel.spec.ts`

**Steps:**
  1. Buka Beranda tanpa login.
    - expect: Kartu artikel dengan judul terlihat.
  2. Catat judul kartu dan periksa tautan artikel kumparannews. Klik sekali hanya jika target internal, tidak tertutup, dan menuju tab yang sama.
    - expect: Alamat artikel sesuai tautan dan judul sesuai kartu.
    - expect: Tidak ada tab tambahan atau pengalihan ke halaman login.
  3. Gulir ke paragraf artikel dan periksa status tamu. Pada Mobile buka menu jika perlu.
    - expect: Paragraf terbaca dan tautan Masuk tersedia.

#### 1.2. TC14 Membuka pilihan reaction sebagai tamu

**File:** `tests/agent/reaction.spec.ts`

**Steps:**
  1. Buka langsung URL artikel Kumparan yang tersedia tanpa login.
    - expect: Judul dan isi artikel terlihat.
  2. Klik ikon add-emoji satu kali untuk membuka panel.
    - expect: Panel reaction-popup-container menampilkan enam pilihan.
  3. Tutup panel hanya melalui latar kosong yang telah diverifikasi. Jangan memilih reaction. Periksa status tamu.
    - expect: Pilihan tidak lagi terlihat, artikel tetap terbuka, dan tautan Masuk tersedia.
