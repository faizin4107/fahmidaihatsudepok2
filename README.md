# Daihatsu Next.js — MySQL

Website sales Daihatsu (Next.js 15) dengan dashboard admin: CRM leads, katalog mobil, promo, dan upload gambar.
Database memakai **MySQL**; login admin dan penyimpanan gambar ditangani aplikasi sendiri (tanpa layanan pihak ketiga).

## Kebutuhan
- Node.js 20+ (LTS)
- MySQL 8.0+ atau MariaDB 10.4+ (teruji di MariaDB 10.4 XAMPP)
- Server/VPS yang menjalankan `next start` (folder upload harus permanen)

## Setup
1. `npm install`
2. Buat database dan user MySQL, contoh:
   ```sql
   CREATE DATABASE daihatsu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'daihatsu_user'@'localhost' IDENTIFIED BY 'password-kuat';
   GRANT SELECT, INSERT, UPDATE, DELETE ON daihatsu.* TO 'daihatsu_user'@'localhost';
   ```
3. Jalankan schema lalu data awal katalog (dengan user yang punya hak CREATE):
   ```
   mysql -u root -p daihatsu < mysql/schema.sql
   mysql -u root -p daihatsu < mysql/seed-catalog.sql
   ```
   **Database yang sudah ada** (dibuat dengan schema versi lama): jalankan file di `mysql/migrations/` sesuai nomor urut (`002-katalog-publik.sql`, `003-testimoni.sql`, …), lalu `seed-catalog.sql`. Seed hanya mengisi baris yang masih kosong, tidak menimpa data yang sudah diedit di admin.
4. Salin `.env.example` ke `.env.local`, isi `DATABASE_URL`.
5. Buat akun admin: `npm run admin:create -- admin@domain.com "password-minimal-10-karakter"`
   (perintah yang sama dengan email yang sudah ada = ganti password + logout semua sesinya).
6. `npm run dev`, buka `http://localhost:3000/admin`.

## Panduan mengisi katalog mobil (admin)
| Kolom | Fungsi | Tampil di |
|---|---|---|
| Nama mobil, Kategori, Deskripsi | Identitas mobil | Kartu katalog di home & halaman detail |
| Slug URL | Alamat halaman, mis. `ayla` → `/mobil/ayla` (huruf kecil, angka, tanda minus) | URL halaman detail & sitemap |
| Harga OTR (Rp) | Harga mulai; boleh dikosongkan | Halaman detail ("Harga mulai …") |
| Urutan tampil | Angka kecil tampil lebih dulu | Urutan kartu di home |
| Foto, Kredit foto, Link sumber foto | Lihat *Panduan foto* di bawah | Kartu, halaman detail, footer (kredit) |
| Keunggulan | Satu poin per baris | Halaman detail ("Informasi kendaraan") |
| **Varian & harga** | Daftar tipe yang dijual, satu varian per baris | Halaman detail (tabel "Pilihan varian & harga") |
| Tampilkan di website | Nonaktif = disembunyikan dari home, halaman detail (404), dan sitemap | — |

**Carousel hero di home** (`app/hero-carousel.tsx`) disusun otomatis, urutannya:
1. Slide pembuka ("Mobil Impian…", foto `public/images/hero.jpg`);
2. Promo aktif yang punya banner, maksimal 3;
3. Empat mobil aktif pertama menurut **Urutan tampil** (yang punya foto).

Untuk mengatur mobil yang tampil di hero, ubah *Urutan tampil* di admin. Slide berganti tiap 6,5 detik, berhenti saat kursor/fokus berada di carousel, dan tidak berputar otomatis bila pengunjung mengaktifkan "kurangi animasi" di perangkatnya.

**Format Varian & harga** — satu baris per varian, `Nama varian | Harga OTR`:
```
1.2 X MT | 165000000
1.2 R CVT | Rp 190.000.000
1.2 R CVT ADS
```
- Harga boleh ditulis dengan titik atau awalan `Rp`; hanya angkanya yang disimpan.
- Harga boleh dikosongkan (baris ke-3 di atas); di website tampil **"Hubungi sales"**.
- Bila **Harga OTR** mobil dikosongkan, "Harga mulai" di halaman detail otomatis memakai harga varian termurah.
- Maksimal 30 varian per mobil. Kosongkan seluruh kotak bila tidak ingin menampilkan tabel varian.

## Testimoni pelanggan (admin → menu *Testimoni*)
- Isi nama (boleh disingkat, mis. "Budi S."), kota, model, bulan pembelian, kata-kata pelanggan **sendiri**, dan foto serah terima (otomatis 1200×900 px, 4:3).
- Testimoni **hanya tampil** bila kotak *izin pelanggan* dicentang **dan** *Tampilkan di website* aktif. Aturan ini juga dicek server dan query database, jadi tidak bisa terlewat.
- Mintalah izin pelanggan (sebaiknya tertulis, mis. lewat chat WhatsApp) sebelum mencentang izin. Bila pelanggan meminta dihapus, hapus atau nonaktifkan testimoninya.
- Jangan pernah membuat testimoni karangan. Bagian *Cerita pelanggan* otomatis tersembunyi bila belum ada testimoni yang tampil.

## Panduan foto untuk admin
| Jenis | Ukuran rekomendasi | Rasio | Tampil di |
|---|---|---|---|
| Foto mobil | **960×600 px** (atau lebih besar dengan rasio sama, mis. 1920×1200) | 8:5 | Kartu katalog di home & halaman detail mobil |
| Banner promo | **1200×675 px** (atau 1920×1080) | 16:9 | Kartu promo di home |
| Foto serah terima | **1200×900 px** | 4:3 | Kartu testimoni di home |

- Format JPG, PNG, atau WebP, maksimal 5 MB.
- Foto dengan ukuran/rasio lain tetap diterima, tetapi otomatis **dipotong dari tengah** lalu diubah ke ukuran di atas. Agar tidak ada bagian penting yang terpotong, siapkan foto dengan rasio yang sama sejak awal.
- Gunakan foto *landscape* dengan mobil berada di tengah dan sedikit ruang kosong di sekelilingnya.
- Bila foto bukan milik sendiri, isi kolom **Kredit foto** dan **Link sumber foto** sesuai lisensinya.

### Warna & galeri di halaman detail (`/mobil/<slug>`)
Diambil dari folder `public/images/<slug>/` (bukan dari admin); nama folder harus sama dengan **Slug URL** mobil:
- `warna/<nama-warna>.png` → pilihan warna eksterior. Nama file menjadi nama warna (`icy-white.png` → "Icy White"); warna lingkaran pemilih ditebak dari kata kunci (white, silver, black, red, …). Gambar tampak depan berlatar putih, mis. 1000×600 px.
- `galeri/*` → tab *Interior & Fitur*, diurutkan menurut nama file.

Bila folder `warna/` tidak ada, halaman detail memakai foto katalog dari admin. Gambar otomatis dikecilkan & dikonversi ke WebP oleh Next.js saat ditampilkan, tetapi simpan file maksimal ±2000 px agar repo tidak membengkak.

## Kebijakan privasi
Halaman `/kebijakan-privasi` (`app/kebijakan-privasi/page.tsx`) menjelaskan data yang dikumpulkan, tujuan, pembagian ke dealer/leasing, layanan pihak ketiga (WhatsApp, Google Maps), dan hak pengunjung menurut UU PDP No. 27/2022. **Perbarui isinya** (dan tanggal `UPDATED`) bila menambah formulir, Google Analytics, atau layanan pihak ketiga lain. Sebaiknya ditinjau oleh dealer/bagian legal sebelum publikasi.

## Data kontak & rekening resmi
Nama sales, nomor WhatsApp/telepon, alamat & jam showroom, tautan Google Maps, dan **nomor rekening resmi** ada di satu file: `lib/contact.ts` (dipakai home, bagian *Kontak*, footer, dan halaman detail mobil). Foto profil: `public/images/fahmi.webp`.
Setiap perubahan nomor rekening **wajib** dicek ulang ke dealer sebelum dipublikasikan.

## Arsitektur
- `lib/db.ts` — pool koneksi MySQL (`mysql2`), waktu disimpan UTC.
- `lib/auth.ts` — login admin: password di-hash `scrypt`, sesi disimpan di tabel `admin_sessions`, cookie `httpOnly` + `SameSite=Strict`, batas 5 percobaan gagal / 15 menit per IP+email.
- `app/api/admin/*` — semua operasi admin; setiap route memanggil `requireAdmin()`. Browser tidak pernah mengakses database langsung.
- `app/api/leads` — endpoint publik untuk menyimpan calon pelanggan.
- `lib/catalog.ts` — data publik: home, `/mobil/[slug]`, dan `sitemap.xml` membaca mobil & promo **aktif** dari database setiap request, jadi perubahan di admin langsung tampil. Promo tampil bila aktif dan tanggal hari ini (WIB) ada di rentang mulai–berakhir.
- `lib/uploads.ts` + `app/media/[...path]` — gambar disimpan di `UPLOAD_DIR` (default `./uploads`) dan disajikan di `/media/...`. Format dicek dari isi file (JPG/PNG/WebP, maks. 5 MB), lalu dipotong tengah dan diubah ukurannya dengan `sharp` ke ukuran bingkai website (WebP):
  - foto mobil **960×600 px (8:5)** = bingkai kartu katalog (`.carimg` di `app/globals.css`);
  - banner promo **1200×675 px (16:9)** = bingkai kartu promo (`.promoimg`);
  - foto serah terima testimoni **1200×900 px (4:3)** = bingkai kartu testimoni (`.tm-photo`).
  Bila rasio bingkai di CSS diubah, ubah juga `IMAGE_SIZES` di `lib/uploads.ts`.
- `app/scroll-effects.tsx` — efek scroll home: elemen `data-reveal` muncul halus saat masuk layar (kartu di dalamnya bergantian), elemen `data-parallax="kecepatan"` bergeser lebih lambat dari scroll (foto hero, dekorasi promo & test drive). Nonaktif otomatis bila pengunjung memilih "kurangi animasi"; tanpa JavaScript semua konten tetap tampil.
- Foto katalog awal ada di `public/images/` (960×600, dari Wikimedia Commons). Kredit fotografer disimpan per mobil (kolom *Kredit foto*) dan wajib tetap tampil selama foto itu dipakai.

## Catatan produksi
- Jalankan di belakang HTTPS (cookie admin memakai flag `Secure` saat `NODE_ENV=production`). Bila memakai reverse proxy (nginx), teruskan header `X-Forwarded-For`.
- Backup rutin database **dan** folder `uploads/`.
- Batas percobaan login disimpan di memori proses; bila menjalankan lebih dari satu instance, tambahkan rate limit di reverse proxy.
- Endpoint `/api/leads` belum punya CAPTCHA/rate limit; tambahkan sebelum form lead dipublikasikan.
- Belum ada form di website yang memanggil `/api/leads` (tombol masih langsung ke WhatsApp).
- Verifikasi semua data kendaraan, harga, promo, dan aset merek resmi sebelum publikasi. Lihat `LAUNCH-CHECKLIST.md`.

## Build
`npm run build` lalu `npm start`.
