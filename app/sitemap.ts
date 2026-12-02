import type { MetadataRoute } from 'next';
import { listActiveCars, orEmpty } from '../lib/catalog';

// Daftar mobil aktif dari database, dihitung ulang per request.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com';
  const now = new Date();
  const cars = await orEmpty(listActiveCars);
  return [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/kebijakan-privasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ...cars.map((c) => ({ url: `${base}/mobil/${c.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 })),
  ];
}
