import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { HttpError } from './http';

// File upload disimpan di luar /public karena `next start` tidak menyajikan file yang ditambahkan setelah build.
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
export const UPLOAD_FOLDERS = ['cars', 'promos', 'testimonials'] as const;
const MAX_BYTES = 5 * 1024 * 1024;

const TYPES = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const;
type Ext = keyof typeof TYPES;

/** Kenali format dari isi file (magic bytes), bukan dari nama/tipe yang dikirim browser. */
function detectExt(buf: Buffer): Ext | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/**
 * Ukuran akhir gambar per folder, sama dengan rasio bingkai di website:
 * - cars: kartu katalog di home (CSS .carimg aspect-ratio 8/5)
 * - promos: kartu promo di home (CSS .promoimg aspect-ratio 16/9)
 * - testimonials: foto serah terima (CSS .tm-photo aspect-ratio 4/3)
 */
export const IMAGE_SIZES = {
  cars: { width: 960, height: 600 },
  promos: { width: 1200, height: 675 },
  testimonials: { width: 1200, height: 900 },
} as const;

/** Simpan gambar (dipotong tengah & diubah ke ukuran bingkai, format WebP) dan kembalikan URL publiknya. */
export async function saveImage(file: File, folder: string): Promise<string> {
  if (!UPLOAD_FOLDERS.includes(folder as (typeof UPLOAD_FOLDERS)[number])) throw new HttpError(400, 'Folder upload tidak valid.');
  if (file.size > MAX_BYTES) throw new HttpError(400, 'Ukuran gambar maksimal 5 MB.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (!detectExt(buf)) throw new HttpError(400, 'Format gambar harus JPG, PNG, atau WebP.');
  const { width, height } = IMAGE_SIZES[folder as keyof typeof IMAGE_SIZES];
  let output: Buffer;
  try {
    output = await sharp(buf)
      .rotate() // ikuti orientasi EXIF dari kamera HP
      .resize(width, height, { fit: 'cover', position: 'centre' })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new HttpError(400, 'Gambar tidak dapat diproses. Coba file lain.');
  }
  const name = `${Date.now()}-${randomUUID()}.webp`;
  await mkdir(path.join(UPLOAD_DIR, folder), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, folder, name), output, { flag: 'wx' });
  return `/media/${folder}/${name}`;
}

/** Baca file untuk route /media; null bila path tidak valid atau file tidak ada. */
export async function readImage(segments: string[]): Promise<{ data: Buffer; type: string } | null> {
  if (segments.length !== 2) return null;
  const [folder, name] = segments;
  const match = /^[a-z0-9-]+\.(jpg|png|webp)$/.exec(name);
  if (!UPLOAD_FOLDERS.includes(folder as (typeof UPLOAD_FOLDERS)[number]) || !match) return null;
  try {
    return { data: await readFile(path.join(UPLOAD_DIR, folder, name)), type: TYPES[match[1] as Ext] };
  } catch {
    return null;
  }
}
