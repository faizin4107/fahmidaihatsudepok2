import { randomUUID } from 'node:crypto';
import { promoSchema } from '../../../../lib/admin-schemas';
import { requireAdmin } from '../../../../lib/auth';
import { insertRow } from '../../../../lib/db';
import { json, pick, readJson, route } from '../../../../lib/http';

export const POST = route(async (req: Request) => {
  await requireAdmin();
  const row = pick(await readJson(req), promoSchema, false);
  await insertRow('promos', { id: randomUUID(), ...row });
  return json({ ok: true });
});
