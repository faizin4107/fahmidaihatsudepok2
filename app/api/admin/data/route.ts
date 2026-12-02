import type { RowDataPacket } from 'mysql2/promise';
import { requireAdmin } from '../../../../lib/auth';
import { jsonArray, toVariants } from '../../../../lib/catalog';
import { db } from '../../../../lib/db';
import { json, route } from '../../../../lib/http';

// Semua data dashboard admin dalam satu request.
export const GET = route(async () => {
  const admin = await requireAdmin();
  const [[leads], [cars], [promos], [testimonials]] = await Promise.all([
    db().query<RowDataPacket[]>('SELECT * FROM leads ORDER BY created_at DESC LIMIT 1000'),
    db().query<RowDataPacket[]>('SELECT * FROM cars ORDER BY sort_order, name'),
    db().query<RowDataPacket[]>('SELECT * FROM promos ORDER BY created_at DESC'),
    db().query<RowDataPacket[]>('SELECT * FROM testimonials ORDER BY sort_order, created_at DESC'),
  ]);
  for (const car of cars) {
    car.variants = toVariants(car.variants);
    car.features = jsonArray(car.features);
  }
  return json({ ok: true, user: { email: admin.email }, leads, cars, promos, testimonials });
});
