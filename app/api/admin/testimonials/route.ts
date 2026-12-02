import { randomUUID } from 'node:crypto';
import { testimonialSchema } from '../../../../lib/admin-schemas';
import { requireAdmin } from '../../../../lib/auth';
import { insertRow } from '../../../../lib/db';
import { HttpError, json, pick, readJson, route } from '../../../../lib/http';

export const POST = route(async (req: Request) => {
  await requireAdmin();
  const row = pick(await readJson(req), testimonialSchema, false);
  if (row.active && !row.consent) throw new HttpError(400, 'Centang izin pelanggan sebelum menampilkan testimoni.');
  await insertRow('testimonials', { id: randomUUID(), ...row });
  return json({ ok: true });
});
