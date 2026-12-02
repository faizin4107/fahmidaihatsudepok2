import { requireAdmin } from '../../../../lib/auth';
import { HttpError, json, route } from '../../../../lib/http';
import { saveImage } from '../../../../lib/uploads';

export const POST = route(async (req: Request) => {
  await requireAdmin();
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'File gambar tidak ditemukan.');
  const url = await saveImage(file, String(form?.get('folder') || ''));
  return json({ ok: true, url });
});
