import { HttpError, bool, date, dateTime, imageUrl, int, oneOf, text } from './http';

export const LEAD_STATUSES = ['baru', 'dihubungi', 'follow-up', 'deal', 'gagal'] as const;

const slug = (v: unknown) => {
  const s = text('Slug URL', { max: 120, required: true })(v) as string;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) throw new HttpError(400, 'Slug URL hanya boleh huruf kecil, angka, dan tanda minus.');
  return s;
};

/** Varian: [{ name, price }] — price dalam rupiah atau null (harga belum dicantumkan). */
const variants = (v: unknown) => {
  const list = v == null ? [] : v;
  if (!Array.isArray(list)) throw new HttpError(400, 'Varian harus berupa daftar.');
  if (list.length > 30) throw new HttpError(400, 'Varian maksimal 30 baris.');
  const items = list.map((item, i) => {
    const row = (item ?? {}) as { name?: unknown; price?: unknown };
    const name = String(row.name ?? '').trim();
    if (!name || name.length > 100) throw new HttpError(400, `Varian baris ${i + 1}: nama wajib diisi (maks. 100 karakter).`);
    const price = row.price === null || row.price === undefined || row.price === '' ? null : Number(row.price);
    if (price !== null && (!Number.isSafeInteger(price) || price < 0)) throw new HttpError(400, `Varian baris ${i + 1}: harga tidak valid.`);
    return { name, price };
  });
  return JSON.stringify(items);
};

/** Daftar keunggulan: array teks, disimpan sebagai JSON. */
const features = (v: unknown) => {
  const list = v == null ? [] : v;
  if (!Array.isArray(list)) throw new HttpError(400, 'Keunggulan harus berupa daftar.');
  const items = list.map((x) => String(x).trim()).filter(Boolean);
  if (items.length > 20) throw new HttpError(400, 'Keunggulan maksimal 20 baris.');
  if (items.some((x) => x.length > 200)) throw new HttpError(400, 'Setiap baris keunggulan maksimal 200 karakter.');
  return JSON.stringify(items);
};

const creditUrl = (v: unknown) => {
  const s = text('Link sumber foto', { max: 500 })(v) as string;
  if (s && !/^https?:\/\//i.test(s)) throw new HttpError(400, 'Link sumber foto harus diawali https://.');
  return s;
};

// Kunci objek = nama kolom tabel.
export const carSchema = {
  slug,
  name: text('Nama mobil', { max: 120, required: true }),
  category: text('Kategori', { max: 80 }),
  description: text('Deskripsi', { max: 5000 }),
  price: int('Harga', { min: 0, nullable: true }),
  image_url: imageUrl,
  image_credit: text('Kredit foto', { max: 300 }),
  image_credit_url: creditUrl,
  variants,
  features,
  sort_order: int('Urutan tampil', { fallback: 100 }),
  active: bool,
};

export const promoSchema = {
  title: text('Judul promo', { max: 200, required: true }),
  description: text('Deskripsi', { max: 5000 }),
  image_url: imageUrl,
  starts_at: date('Tanggal mulai'),
  ends_at: date('Tanggal berakhir'),
  cta_text: text('Teks tombol CTA', { max: 80 }),
  active: bool,
};

export const leadUpdateSchema = {
  status: oneOf('Status', LEAD_STATUSES),
  notes: text('Catatan', { max: 5000 }),
  follow_up_at: dateTime('Jadwal follow-up'),
  assigned_to: text('PIC / Sales', { max: 120, nullable: true }),
};

/** Bulan pembelian 'YYYY-MM' atau null. */
const month = (v: unknown) => {
  if (v === '' || v == null) return null;
  if (typeof v !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) throw new HttpError(400, 'Bulan pembelian tidak valid.');
  return v;
};

export const testimonialSchema = {
  customer_name: text('Nama pelanggan', { max: 100, required: true }),
  city: text('Kota', { max: 80 }),
  car_model: text('Model mobil', { max: 120 }),
  purchase_month: month,
  quote: text('Testimoni', { max: 1000, required: true }),
  image_url: imageUrl,
  consent: bool,
  active: bool,
  sort_order: int('Urutan tampil', { fallback: 100 }),
};
