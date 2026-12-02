import { leadUpdateSchema } from '../../../../../lib/admin-schemas';
import { requireAdmin } from '../../../../../lib/auth';
import { updateRow } from '../../../../../lib/db';
import { json, pick, readJson, route } from '../../../../../lib/http';

// Update data CRM (status, catatan, jadwal follow-up, PIC).
export const PATCH = route(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  await updateRow('leads', (await params).id, pick(await readJson(req), leadUpdateSchema, true));
  return json({ ok: true });
});
