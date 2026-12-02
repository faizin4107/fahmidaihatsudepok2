import { carSchema } from '../../../../../lib/admin-schemas';
import { requireAdmin } from '../../../../../lib/auth';
import { deleteRow, updateRow } from '../../../../../lib/db';
import { json, pick, readJson, route } from '../../../../../lib/http';

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  await updateRow('cars', (await params).id, pick(await readJson(req), carSchema, true));
  return json({ ok: true });
});

export const DELETE = route(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  await deleteRow('cars', (await params).id);
  return json({ ok: true });
});
