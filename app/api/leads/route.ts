import { randomUUID } from 'node:crypto';
import { insertRow } from '../../../lib/db';
import { json, readJson, route, text } from '../../../lib/http';

// Endpoint publik: menyimpan calon pelanggan dari form website.
export const POST = route(async (req: Request) => {
  const body = await readJson(req);
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  if (name.length < 2 || name.length > 100 || phone.length < 8 || phone.length > 30) {
    return json({ ok: false, message: 'Nama atau nomor WhatsApp tidak valid.' }, 400);
  }
  await insertRow('leads', {
    id: randomUUID(),
    name,
    phone,
    model: text('Model', { max: 120, nullable: true })(body.model),
    source: text('Sumber', { max: 80 })(body.source) || 'website',
    notes: '',
  });
  return json({ ok: true, message: 'Terima kasih, data berhasil dikirim.' });
});
