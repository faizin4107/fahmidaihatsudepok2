import { cookies } from 'next/headers';
import { createHash, randomBytes } from 'node:crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { db } from './db';
import { HttpError } from './http';
import { hashPassword, verifyPassword } from './password.mjs';

const COOKIE = 'daihatsu_admin';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
// Token mentah hanya ada di cookie; database menyimpan hash-nya.
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export type Admin = { id: string; email: string };

// ---- Batas percobaan login (per proses; cukup untuk satu server VPS) ----
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

function assertNotLocked(key: string) {
  const f = failures.get(key);
  if (f && f.count >= MAX_FAILS && f.until > Date.now()) {
    throw new HttpError(429, 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.');
  }
}
function recordFailure(key: string) {
  if (failures.size > 10_000) for (const [k, v] of failures) if (v.until <= Date.now()) failures.delete(k);
  const f = failures.get(key);
  const fresh = !f || f.until <= Date.now();
  failures.set(key, { count: fresh ? 1 : f.count + 1, until: Date.now() + WINDOW_MS });
}

// Hash pembanding agar waktu respons sama ketika email tidak terdaftar.
let dummyHash: Promise<string> | undefined;

/** Verifikasi email+password, buat sesi, dan set cookie. */
export async function login(emailInput: string, password: string, ip: string): Promise<Admin> {
  const email = emailInput.trim().toLowerCase();
  const key = `${ip}|${email}`;
  assertNotLocked(key);
  const [rows] = await db().execute<RowDataPacket[]>('SELECT id, email, password_hash FROM admin_users WHERE email = ?', [email]);
  const user = rows[0];
  const valid = await verifyPassword(password, user ? user.password_hash : await (dummyHash ??= hashPassword('dummy')));
  if (!user || !valid) {
    recordFailure(key);
    throw new HttpError(401, 'Email atau password salah.');
  }
  failures.delete(key);

  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_MS);
  await db().execute('DELETE FROM admin_sessions WHERE expires_at < ?', [new Date()]);
  await db().execute('INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)', [hashToken(token), user.id, expires]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  });
  return { id: user.id, email: user.email };
}

export async function getAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [rows] = await db().execute<RowDataPacket[]>(
    'SELECT u.id, u.email FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id WHERE s.token_hash = ? AND s.expires_at > ?',
    [hashToken(token), new Date()],
  );
  return rows[0] ? { id: rows[0].id, email: rows[0].email } : null;
}

/** Wajib dipanggil di setiap route admin; melempar 401 bila belum login. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, 'Sesi login berakhir. Silakan login kembali.');
  return admin;
}

export async function logout() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db().execute('DELETE FROM admin_sessions WHERE token_hash = ?', [hashToken(token)]);
  store.delete(COOKIE);
}
