-- Migrasi 002: kolom untuk katalog publik (kredit foto & daftar keunggulan).
-- Jalankan SEKALI pada database yang dibuat dengan versi schema.sql sebelumnya:
--   mysql -u USER -p NAMA_DATABASE < mysql/migrations/002-katalog-publik.sql
-- Setelah itu jalankan mysql/seed-catalog.sql untuk mengisi data awal katalog.
ALTER TABLE cars
  ADD COLUMN image_credit VARCHAR(300) NOT NULL DEFAULT '' AFTER image_url,
  ADD COLUMN image_credit_url VARCHAR(500) NOT NULL DEFAULT '' AFTER image_credit,
  ADD COLUMN features JSON NULL AFTER variants;
