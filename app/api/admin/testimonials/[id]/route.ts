import type { RowDataPacket } from 'mysql2/promise';
import { testimonialSchema } from '../../../../../lib/admin-schemas';
import { requireAdmin } from '../../../../../lib/auth';
import { db, deleteRow, updateRow } from '../../../../../lib/db';
import { HttpError, json, pick, readJson, route } from '../../../../../lib/http';

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const { id } = await params;
  const row = pick(await readJson(req), testimonialSchema, true);
  // Tidak boleh tampil tanpa izin: cek gabungan nilai baru + nilai yang tersimpan.
  const [rows] = await db().execute<RowDataPacket[]>('SELECT active, consent FROM testimonials WHERE id = ?', [id]);
  if (!rows[0]) throw new HttpError(404, 'Data tidak ditemukan.');
  const active = row.active ?? rows[0].active;
  const consent = row.consent ?? rows[0].consent;
  if (active && !consent) throw new HttpError(400, 'Centang izin pelanggan sebelum menampilkan testimoni.');
  await updateRow('testimonials', id, row);
  return json({ ok: true });
});

export const DELETE = route(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  await deleteRow('testimonials', (await params).id);
  return json({ ok: true });
});
