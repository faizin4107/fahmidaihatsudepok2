-- Migrasi 003: testimoni pelanggan yang dikelola dari admin.
-- Jalankan SEKALI pada database lama:
--   mysql -u USER -p NAMA_DATABASE < mysql/migrations/003-testimoni.sql
-- Testimoni hanya tampil di website bila active = 1 DAN consent = 1 (izin pelanggan sudah didapat).
CREATE TABLE IF NOT EXISTS testimonials (
  id CHAR(36) NOT NULL PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL DEFAULT '',
  car_model VARCHAR(120) NOT NULL DEFAULT '',
  purchase_month CHAR(7) NULL,
  quote TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  consent TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 100,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX testimonials_public_idx (active, consent, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
