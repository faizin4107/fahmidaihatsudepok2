import type { RowDataPacket } from 'mysql2/promise';
import { db } from './db';

// Data katalog untuk halaman publik (hanya baris aktif).

export type PublicCar = {
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  image_url: string;
  image_credit: string;
  image_credit_url: string;
  features: string[];
  variants: Variant[];
};

export type Variant = { name: string; price: number | null };

export type PublicPromo = {
  id: string;
  title: string;
  description: string;
  image_url: string;
  starts_at: string | null;
  ends_at: string | null;
  cta_text: string;
};

/** Kolom JSON: MySQL mengembalikan array, MariaDB mengembalikan string. */
export function jsonArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Normalisasi isi kolom variants (juga data lama berbentuk teks atau { nama, harga }). */
export function toVariants(value: unknown): Variant[] {
  return jsonArray(value).flatMap((item) => {
    if (typeof item === 'string') return item.trim() ? [{ name: item.trim(), price: null }] : [];
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const name = String(row.name ?? row.nama ?? '').trim();
    const raw = row.price ?? row.harga;
    const price = raw === null || raw === undefined || raw === '' ? null : Number(raw);
    return name ? [{ name, price: Number.isFinite(price) ? price : null }] : [];
  });
}

const CAR_COLUMNS = 'slug, name, category, description, price, image_url, image_credit, image_credit_url, features, variants';
const toCar = (r: RowDataPacket): PublicCar => ({
  slug: r.slug,
  name: r.name,
  category: r.category,
  description: r.description,
  price: r.price === null ? null : Number(r.price),
  image_url: r.image_url,
  image_credit: r.image_credit,
  image_credit_url: r.image_credit_url,
  features: jsonArray(r.features).map(String),
  variants: toVariants(r.variants),
});

export async function listActiveCars(): Promise<PublicCar[]> {
  const [rows] = await db().query<RowDataPacket[]>(`SELECT ${CAR_COLUMNS} FROM cars WHERE active = 1 ORDER BY sort_order, name`);
  return rows.map(toCar);
}

export async function getActiveCar(slug: string): Promise<PublicCar | null> {
  const [rows] = await db().execute<RowDataPacket[]>(`SELECT ${CAR_COLUMNS} FROM cars WHERE active = 1 AND slug = ?`, [slug]);
  return rows[0] ? toCar(rows[0]) : null;
}

/** Promo aktif yang sedang berlaku (tanggal dihitung dalam zona waktu WIB). */
export async function listActivePromos(): Promise<PublicPromo[]> {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT id, title, description, image_url, starts_at, ends_at, cta_text FROM promos
     WHERE active = 1 AND (starts_at IS NULL OR starts_at <= ?) AND (ends_at IS NULL OR ends_at >= ?)
     ORDER BY created_at DESC`,
    [today, today],
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    image_url: r.image_url,
    starts_at: r.starts_at,
    ends_at: r.ends_at,
    cta_text: r.cta_text,
  }));
}

/** Halaman publik tetap tampil walau database bermasalah; error dicatat di log server. */
export async function orEmpty<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch (err) {
    console.error('Gagal memuat data katalog:', err);
    return [];
  }
}

export type PublicTestimonial = {
  id: string;
  customer_name: string;
  city: string;
  car_model: string;
  purchase_month: string | null;
  quote: string;
  image_url: string;
};

/** Testimoni yang aktif DAN sudah mendapat izin pelanggan. */
export async function listPublicTestimonials(): Promise<PublicTestimonial[]> {
  const [rows] = await db().query<RowDataPacket[]>(
    'SELECT id, customer_name, city, car_model, purchase_month, quote, image_url FROM testimonials WHERE active = 1 AND consent = 1 ORDER BY sort_order, created_at DESC LIMIT 12',
  );
  return rows.map((r) => ({
    id: r.id,
    customer_name: r.customer_name,
    city: r.city,
    car_model: r.car_model,
    purchase_month: r.purchase_month,
    quote: r.quote,
    image_url: r.image_url,
  }));
}
