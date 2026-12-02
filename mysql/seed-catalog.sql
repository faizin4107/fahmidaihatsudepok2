-- Data awal katalog mobil. Aman dijalankan ulang:
-- - slug yang belum ada → ditambahkan;
-- - baris yang masih kosong (deskripsi & gambar belum diisi) → dilengkapi;
-- - baris yang sudah diedit di admin → TIDAK diubah.
-- Jalankan: mysql -u USER -p NAMA_DATABASE < mysql/seed-catalog.sql
-- Foto: Wikimedia Commons (Creative Commons). Kredit wajib tetap ditampilkan selama foto dipakai.

SET NAMES utf8mb4;

CREATE TEMPORARY TABLE seed_cars (
  slug VARCHAR(120) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  image_credit VARCHAR(300) NOT NULL,
  image_credit_url VARCHAR(500) NOT NULL,
  features TEXT NOT NULL,
  sort_order INT NOT NULL
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_cars VALUES
('ayla','Ayla','City Car','Compact, praktis dan ekonomis untuk aktivitas sehari-hari.','/images/ayla.jpg',
 'Haysnawri10, CC BY 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2023_Daihatsu_Ayla_1.2_R_(front).jpg',
 '["Praktis untuk perkotaan","Pilihan transmisi sesuai varian","Konsultasikan promo dan ketersediaan"]',10),
('sigra','Sigra','Family LCGC','Pilihan kendaraan keluarga dengan konfigurasi tempat duduk hingga 7 orang.','/images/sigra.jpg',
 'Andra Febrian, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2022_Daihatsu_Sigra_R_Deluxe_(Indonesia)_front_view.jpg',
 '["Kendaraan keluarga","Pilihan varian beragam","Konsultasikan promo dan ketersediaan"]',20),
('xenia','Xenia','Family MPV','MPV untuk menemani aktivitas dan perjalanan bersama keluarga.','/images/xenia.jpg',
 'オーバードライブ83, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2021_Daihatsu_Xenia_1.3_R_ADS_Package_W100RG_(20240413).jpg',
 '["Kabin untuk kebutuhan keluarga","Pilihan varian","Konsultasikan promo dan ketersediaan"]',30),
('terios','Terios','SUV','SUV untuk aktivitas dan perjalanan dengan gaya yang tangguh.','/images/terios.jpg',
 'Haysnawri10, CC BY 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2024_Daihatsu_Terios_X_(cropped).jpg',
 '["SUV","Kenyamanan perjalanan","Konsultasikan promo dan ketersediaan"]',40),
('rocky','Rocky','Compact SUV','Compact SUV dengan tampilan modern dan dinamis.','/images/rocky.jpg',
 'Andra Febrian, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2021_Daihatsu_Rocky_1.0_TC_R_ADS_Package_(Indonesia)_front_view_02.jpg',
 '["Compact SUV","Desain modern","Konsultasikan promo dan ketersediaan"]',50),
('gran-max','Gran Max','Commercial','Kendaraan serbaguna untuk mendukung kebutuhan usaha.','/images/gran-max.jpg',
 'オーバードライブ83, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2015_Daihatsu_Gran_Max_1.3_D_S401RV_(20191219).jpg',
 '["Solusi kebutuhan usaha","Pilihan konfigurasi","Konsultasikan promo dan ketersediaan"]',60),
('luxio','Luxio','Family / Utility','Kendaraan serbaguna dengan ruang yang lapang.','/images/luxio.jpg',
 'Wilzz99, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:2019_Daihatsu_Luxio_1.5_X_van_(S402RG;_01-20-2019),_South_Tangerang.jpg',
 '["Ruang kabin lapang","Serbaguna","Konsultasikan promo dan ketersediaan"]',70),
('rocky-hybrid','Rocky Hybrid','Hybrid SUV','Jelajahi pilihan teknologi hybrid dan konsultasikan detail unit.','/images/rocky-hybrid.jpg',
 'Sulthan Naufal, CC BY-SA 4.0, via Wikimedia Commons','https://commons.wikimedia.org/wiki/File:Daihatsu_Rocky_e-Smart_Hybrid_ACTIVe_(GIIAS_2026).jpg',
 '["Teknologi hybrid","Compact SUV","Konfirmasi spesifikasi resmi dan ketersediaan"]',80);

INSERT IGNORE INTO cars (id, slug, name, category, description, image_url, image_credit, image_credit_url, variants, features, sort_order, active)
SELECT UUID(), slug, name, category, description, image_url, image_credit, image_credit_url, JSON_ARRAY(), features, sort_order, 1 FROM seed_cars;

UPDATE cars c JOIN seed_cars s ON s.slug = c.slug
SET c.category = s.category, c.description = s.description, c.image_url = s.image_url,
    c.image_credit = s.image_credit, c.image_credit_url = s.image_credit_url,
    c.features = s.features, c.sort_order = s.sort_order
WHERE c.description = '' AND c.image_url = '';

DROP TEMPORARY TABLE seed_cars;
