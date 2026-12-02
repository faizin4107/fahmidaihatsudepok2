import { NextResponse } from 'next/server';

/** Error dengan status HTTP dan pesan yang aman ditampilkan ke pengguna. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Membungkus route handler: semua error diubah menjadi respons JSON { ok:false, message }. */
export function route<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (err) {
      if (err instanceof HttpError) return json({ ok: false, message: err.message }, err.status);
      const code = (err as { code?: string }).code;
      if (code === 'ER_DUP_ENTRY') return json({ ok: false, message: 'Data dengan slug/email tersebut sudah ada.' }, 409);
      if (code === 'ECONNREFUSED' || code === 'ER_ACCESS_DENIED_ERROR' || code === 'ER_BAD_DB_ERROR' || code === 'ENOTFOUND') {
        console.error(err);
        return json({ ok: false, message: 'Database tidak dapat dihubungi. Periksa DATABASE_URL.' }, 503);
      }
      console.error(err);
      return json({ ok: false, message: 'Terjadi kesalahan pada server.' }, 500);
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Format request tidak valid.');
  return body as Record<string, unknown>;
}

// ---- Validasi field ----------------------------------------------------------------------
// Setiap parser menerima nilai mentah dari body dan mengembalikan nilai siap simpan, atau melempar HttpError 400.

type Parser = (value: unknown) => unknown;
const bad = (message: string) => new HttpError(400, message);

export const text = (label: string, opts: { max: number; required?: boolean; nullable?: boolean }): Parser => (v) => {
  const s = v == null ? '' : typeof v === 'string' ? v.trim() : String(v).trim();
  if (opts.required && !s) throw bad(`${label} wajib diisi.`);
  if (s.length > opts.max) throw bad(`${label} maksimal ${opts.max} karakter.`);
  return opts.nullable && !s ? null : s;
};

export const bool = (v: unknown) => v === true || v === 1 || v === '1' || v === 'true';

export const int = (label: string, opts: { min?: number; nullable?: boolean; fallback?: number } = {}): Parser => (v) => {
  if (v === '' || v == null) {
    if (opts.nullable) return null;
    if (opts.fallback !== undefined) return opts.fallback;
    throw bad(`${label} wajib diisi.`);
  }
  const n = Number(v);
  if (!Number.isSafeInteger(n) || (opts.min !== undefined && n < opts.min)) throw bad(`${label} tidak valid.`);
  return n;
};

export const oneOf = <T extends string>(label: string, values: readonly T[]): Parser => (v) => {
  if (!values.includes(v as T)) throw bad(`${label} tidak valid.`);
  return v;
};

/** Tanggal 'YYYY-MM-DD' atau null. */
export const date = (label: string): Parser => (v) => {
  if (v === '' || v == null) return null;
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw bad(`${label} tidak valid.`);
  return v;
};

/** Waktu ISO 8601 → Date (disimpan UTC) atau null. */
export const dateTime = (label: string): Parser => (v) => {
  if (v === '' || v == null) return null;
  const d = typeof v === 'string' ? new Date(v) : null;
  if (!d || Number.isNaN(d.getTime())) throw bad(`${label} tidak valid.`);
  return d;
};

/** URL gambar: kosong, path lokal (/media/...), atau http(s). */
export const imageUrl: Parser = (v) => {
  const s = text('URL gambar', { max: 500 })(v) as string;
  if (s && !/^(https?:\/\/|\/)/i.test(s)) throw bad('URL gambar harus diawali https:// atau /.');
  return s;
};

/** Ambil & validasi field sesuai schema. Mode partial hanya memproses field yang dikirim. */
export function pick(body: Record<string, unknown>, schema: Record<string, Parser>, partial: boolean) {
  const out: Record<string, unknown> = {};
  for (const [key, parse] of Object.entries(schema)) {
    if (partial && body[key] === undefined) continue;
    out[key] = parse(body[key]);
  }
  if (partial && !Object.keys(out).length) throw bad('Tidak ada data yang diubah.');
  return out;
}
