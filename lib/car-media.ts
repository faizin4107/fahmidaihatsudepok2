import { readdir } from 'node:fs/promises';
import path from 'node:path';

// Gambar halaman detail mobil diambil dari folder public/images/<slug>/ (server saja):
// - warna/<nama-warna>.png → pilihan warna eksterior; nama file = nama warna (mis. icy-white.png → "Icy White")
// - galeri/*               → foto interior & fitur, diurutkan menurut nama file
// Folder yang tidak ada = bagian itu tidak ditampilkan.

export type CarColor = { name: string; hex: string; image: string };
export type CarMedia = { colors: CarColor[]; gallery: string[] };

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');
const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;

// Warna swatch ditebak dari kata kunci nama warna; urutan penting (mis. "purplish silver" → ungu).
const SWATCHES: [RegExp, string][] = [
  [/purpl/, '#8e7fa6'],
  [/green|gun/, '#4a5650'],
  [/bronze/, '#8a6a4f'],
  [/orange/, '#e2702a'],
  [/yellow/, '#e5bf1d'],
  [/red/, '#b3172b'],
  [/blue/, '#1f5fbf'],
  [/black/, '#16181d'],
  [/gr[ae]y|granite/, '#6b7280'],
  [/silver/, '#c3c7cd'],
  [/white|pearl/, '#f8fafc'],
];

async function listImages(slug: string, folder: string): Promise<string[]> {
  try {
    const files = await readdir(path.join(IMAGES_DIR, slug, folder));
    return files
      .filter((f) => IMAGE_FILE.test(f))
      .sort((a, b) => a.localeCompare(b, 'id', { numeric: true }))
      .map((f) => `/images/${slug}/${folder}/${encodeURIComponent(f)}`);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
}

export async function getCarMedia(slug: string): Promise<CarMedia> {
  if (!/^[a-z0-9-]+$/.test(slug)) return { colors: [], gallery: [] };
  const [colorFiles, gallery] = await Promise.all([listImages(slug, 'warna'), listImages(slug, 'galeri')]);
  const colors = colorFiles.map((image) => {
    const key = decodeURIComponent(image.split('/').pop()!).replace(IMAGE_FILE, '').toLowerCase();
    const name = key.split(/[-_ ]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const hex = SWATCHES.find(([re]) => re.test(key))?.[1] ?? '#9ca3af';
    return { name, hex, image };
  });
  return { colors, gallery };
}
