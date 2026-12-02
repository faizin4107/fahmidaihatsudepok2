import { login } from '../../../../lib/auth';
import { HttpError, json, readJson, route } from '../../../../lib/http';

export const POST = route(async (req: Request) => {
  const body = await readJson(req);
  const email = typeof body.email === 'string' ? body.email : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password || email.length > 190 || password.length > 200) throw new HttpError(400, 'Email dan password wajib diisi.');
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
  const admin = await login(email, password, ip);
  return json({ ok: true, user: { email: admin.email } });
});
