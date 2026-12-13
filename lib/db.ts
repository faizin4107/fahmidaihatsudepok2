import mysql from 'mysql2';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { HttpError } from './http';
import { variantsForModelSlug } from './otr-catalog';

// Satu pool per proses; disimpan di globalThis agar tidak berlipat saat hot reload di mode dev.
type Row = Record<string, unknown>;
type MockStore = {
  cars: Row[];
  promos: Row[];
  leads: Row[];
  testimonials: Row[];
  admin_users: Row[];
  admin_sessions: Row[];
};

const globalForDb = globalThis as unknown as {
  mysqlPool?: Pool;
  mockStore?: MockStore;
  mockWarned?: boolean;
  useMock?: boolean;
};

const CONN_ERR_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EAI_AGAIN',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'PROTOCOL_CONNECTION_LOST',
]);

function isConnError(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code;
  return Boolean(code && CONN_ERR_CODES.has(code));
}

function createSeedStore(): MockStore {
  const now = new Date().toISOString();
  const seedCars: Row[] = [
    {
      id: 'seed-ayla',
      slug: 'ayla',
      name: 'Ayla',
      category: 'City Car',
      description: 'Compact, praktis dan ekonomis untuk aktivitas sehari-hari.',
      price: null,
      image_url: '/images/ayla.jpg',
      image_credit: 'Haysnawri10, CC BY 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2023_Daihatsu_Ayla_1.2_R_(front).jpg',
      variants: JSON.stringify(variantsForModelSlug('ayla')),
      features: JSON.stringify(['Praktis untuk perkotaan', 'Pilihan transmisi sesuai varian', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 10,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-sigra',
      slug: 'sigra',
      name: 'Sigra',
      category: 'Family LCGC',
      description: 'Pilihan kendaraan keluarga dengan konfigurasi tempat duduk hingga 7 orang.',
      price: null,
      image_url: '/images/sigra.jpg',
      image_credit: 'Andra Febrian, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2022_Daihatsu_Sigra_R_Deluxe_(Indonesia)_front_view.jpg',
      variants: JSON.stringify(variantsForModelSlug('sigra')),
      features: JSON.stringify(['Kendaraan keluarga', 'Pilihan varian beragam', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 20,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-xenia',
      slug: 'xenia',
      name: 'Xenia',
      category: 'Family MPV',
      description: 'MPV untuk menemani aktivitas dan perjalanan bersama keluarga.',
      price: null,
      image_url: '/images/xenia.jpg',
      image_credit: 'オーバードライブ83, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2021_Daihatsu_Xenia_1.3_R_ADS_Package_W100RG_(20240413).jpg',
      variants: JSON.stringify(variantsForModelSlug('xenia')),
      features: JSON.stringify(['Kabin untuk kebutuhan keluarga', 'Pilihan varian', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 30,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-terios',
      slug: 'terios',
      name: 'Terios',
      category: 'SUV',
      description: 'SUV untuk aktivitas dan perjalanan dengan gaya yang tangguh.',
      price: null,
      image_url: '/images/terios.jpg',
      image_credit: 'Haysnawri10, CC BY 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2024_Daihatsu_Terios_X_(cropped).jpg',
      variants: JSON.stringify(variantsForModelSlug('terios')),
      features: JSON.stringify(['SUV', 'Kenyamanan perjalanan', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 40,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-rocky',
      slug: 'rocky',
      name: 'Rocky',
      category: 'Compact SUV',
      description: 'Compact SUV dengan tampilan modern dan dinamis.',
      price: null,
      image_url: '/images/rocky.jpg',
      image_credit: 'Andra Febrian, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2021_Daihatsu_Rocky_1.0_TC_R_ADS_Package_(Indonesia)_front_view_02.jpg',
      variants: JSON.stringify(variantsForModelSlug('rocky')),
      features: JSON.stringify(['Compact SUV', 'Desain modern', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 50,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-sirion',
      slug: 'sirion',
      name: 'Sirion',
      category: 'City Car',
      description: 'Hatchback lincah dan stylish untuk mobilitas perkotaan.',
      price: null,
      image_url: '/images/sirion/utama.png',
      image_credit: '',
      image_credit_url: '',
      variants: JSON.stringify(variantsForModelSlug('sirion')),
      features: JSON.stringify(['Transmisi CVT responsif', 'Desain sporty & kompak', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 55,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-gran-max',
      slug: 'gran-max',
      name: 'Gran Max',
      category: 'Commercial',
      description: 'Kendaraan serbaguna untuk mendukung kebutuhan usaha.',
      price: null,
      image_url: '/images/gran-max.jpg',
      image_credit: 'オーバードライブ83, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2015_Daihatsu_Gran_Max_1.3_D_S401RV_(20191219).jpg',
      variants: JSON.stringify(variantsForModelSlug('gran-max')),
      features: JSON.stringify(['Solusi kebutuhan usaha', 'Pilihan konfigurasi', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 60,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-luxio',
      slug: 'luxio',
      name: 'Luxio',
      category: 'Family / Utility',
      description: 'Kendaraan serbaguna dengan ruang yang lapang.',
      price: null,
      image_url: '/images/luxio.jpg',
      image_credit: 'Wilzz99, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:2019_Daihatsu_Luxio_1.5_X_van_(S402RG;_01-20-2019),_South_Tangerang.jpg',
      variants: JSON.stringify(variantsForModelSlug('luxio')),
      features: JSON.stringify(['Ruang kabin lapang', 'Serbaguna', 'Konsultasikan promo dan ketersediaan']),
      sort_order: 70,
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'seed-rocky-hybrid',
      slug: 'rocky-hybrid',
      name: 'Rocky Hybrid',
      category: 'Hybrid SUV',
      description: 'Jelajahi pilihan teknologi hybrid dan konsultasikan detail unit.',
      price: null,
      image_url: '/images/rocky-hybrid.jpg',
      image_credit: 'Sulthan Naufal, CC BY-SA 4.0, via Wikimedia Commons',
      image_credit_url: 'https://commons.wikimedia.org/wiki/File:Daihatsu_Rocky_e-Smart_Hybrid_ACTIVe_(GIIAS_2026).jpg',
      variants: JSON.stringify(variantsForModelSlug('rocky-hybrid')),
      features: JSON.stringify(['Teknologi hybrid', 'Compact SUV', 'Konfirmasi spesifikasi resmi dan ketersediaan']),
      sort_order: 80,
      active: true,
      created_at: now,
      updated_at: now,
    },
  ];
  return {
    cars: seedCars,
    promos: [],
    leads: [],
    testimonials: [],
    admin_users: [],
    admin_sessions: [],
  };
}

function getMockStore(): MockStore {
  if (!globalForDb.mockWarned) {
    console.warn('[AI Studio] Database not connected — using in-memory mock database');
    globalForDb.mockWarned = true;
  }
  return (globalForDb.mockStore ??= createSeedStore());
}

function getMockTable(store: MockStore, table: string): Row[] {
  if (table in store) return store[table as keyof MockStore];
  throw new HttpError(400, `Tabel tidak dikenal: ${table}`);
}

async function mockQuery(sql: string, params: unknown[] = []): Promise<[RowDataPacket[], unknown[]]> {
  const store = getMockStore();
  const s = sql.replace(/\s+/g, ' ').trim();

  if (s.includes('FROM cars WHERE active = 1 AND slug = ?')) {
    const slug = String(params[0] ?? '');
    const rows = store.cars.filter((c) => Boolean(c.active) && c.slug === slug);
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM cars WHERE active = 1')) {
    const rows = store.cars
      .filter((c) => Boolean(c.active))
      .slice()
      .sort((a, b) => Number(a.sort_order ?? 100) - Number(b.sort_order ?? 100) || String(a.name).localeCompare(String(b.name)));
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM cars')) {
    const rows = store.cars
      .slice()
      .sort((a, b) => Number(a.sort_order ?? 100) - Number(b.sort_order ?? 100) || String(a.name).localeCompare(String(b.name)));
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM promos WHERE active = 1')) {
    const today = String(params[0] ?? '');
    const rows = store.promos
      .filter((p) => {
        if (!p.active) return false;
        if (p.starts_at && String(p.starts_at) > today) return false;
        if (p.ends_at && String(p.ends_at) < today) return false;
        return true;
      })
      .slice()
      .sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')));
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM promos')) {
    const rows = store.promos.slice().sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')));
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM testimonials WHERE active = 1 AND consent = 1')) {
    const rows = store.testimonials
      .filter((t) => Boolean(t.active) && Boolean(t.consent))
      .slice()
      .sort((a, b) => Number(a.sort_order ?? 100) - Number(b.sort_order ?? 100) || String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')))
      .slice(0, 12);
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM testimonials WHERE id = ?')) {
    const id = String(params[0] ?? '');
    const rows = store.testimonials.filter((t) => t.id === id);
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM testimonials')) {
    const rows = store.testimonials
      .slice()
      .sort((a, b) => Number(a.sort_order ?? 100) - Number(b.sort_order ?? 100) || String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')));
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM leads')) {
    const rows = store.leads
      .slice()
      .sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')))
      .slice(0, 1000);
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM admin_users WHERE email = ?')) {
    const email = String(params[0] ?? '');
    const rows = store.admin_users.filter((u) => u.email === email);
    return [rows as RowDataPacket[], []];
  }
  if (s.includes('FROM admin_sessions s JOIN admin_users u')) {
    const tokenHash = String(params[0] ?? '');
    const now = params[1] instanceof Date ? params[1].getTime() : Date.now();
    const session = store.admin_sessions.find((x) => x.token_hash === tokenHash && new Date(String(x.expires_at)).getTime() > now);
    const user = session ? store.admin_users.find((u) => u.id === session.admin_id) : undefined;
    return [user ? ([{ id: user.id, email: user.email }] as RowDataPacket[]) : [], []];
  }
  if (s.startsWith('DELETE FROM admin_sessions WHERE expires_at < ?')) {
    const cutoff = params[0] instanceof Date ? params[0].getTime() : Date.now();
    store.admin_sessions = store.admin_sessions.filter((x) => new Date(String(x.expires_at)).getTime() >= cutoff);
    return [{ affectedRows: 0 } as unknown as RowDataPacket[], []];
  }
  if (s.startsWith('DELETE FROM admin_sessions WHERE token_hash = ?')) {
    const tokenHash = String(params[0] ?? '');
    store.admin_sessions = store.admin_sessions.filter((x) => x.token_hash !== tokenHash);
    return [{ affectedRows: 1 } as unknown as RowDataPacket[], []];
  }
  if (s.startsWith('INSERT INTO admin_sessions')) {
    store.admin_sessions.push({
      token_hash: params[0],
      admin_id: params[1],
      expires_at: params[2] instanceof Date ? params[2].toISOString() : params[2],
    });
    return [{ affectedRows: 1 } as unknown as RowDataPacket[], []];
  }
  return [[], []];
}

function createMockPool(): Pool {
  const runner = (sql: string, params?: unknown[]) => mockQuery(sql, Array.isArray(params) ? params : []);
  return {
    query: runner,
    execute: runner,
  } as unknown as Pool;
}

function wrapPoolWithFallback(realPool: Pool): Pool {
  const mockPool = createMockPool();
  const run = (method: 'query' | 'execute') => async (sql: string, params?: unknown[]) => {
    if (globalForDb.useMock) {
      return (mockPool[method] as (s: string, p?: unknown[]) => Promise<unknown>)(sql, params);
    }
    try {
      return await (realPool[method] as (s: string, p?: unknown[]) => Promise<unknown>)(sql, params);
    } catch (err) {
      if (isConnError(err)) {
        globalForDb.useMock = true;
        return (mockPool[method] as (s: string, p?: unknown[]) => Promise<unknown>)(sql, params);
      }
      throw err;
    }
  };
  return {
    query: run('query'),
    execute: run('execute'),
  } as unknown as Pool;
}

export function db(): Pool {
  if (globalForDb.useMock) return createMockPool();
  if (globalForDb.mysqlPool) return globalForDb.mysqlPool;
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    globalForDb.useMock = true;
    globalForDb.mysqlPool = createMockPool();
    return globalForDb.mysqlPool;
  }
  try {
    const pool = mysql.createPool({
      uri,
      connectionLimit: 10,
      connectTimeout: 2000,
      timezone: 'Z', // DATETIME dibaca/ditulis sebagai UTC
      dateStrings: ['DATE'], // kolom DATE dikembalikan sebagai 'YYYY-MM-DD'
      typeCast(field, next) {
        // TINYINT(1) → boolean
        if (field.type === 'TINY' && field.length === 1) {
          const v = field.string();
          return v === null ? null : v === '1';
        }
        return next();
      },
    });
    pool.on('connection', (conn) => {
      conn.query("SET time_zone = '+00:00'");
    });
    globalForDb.mysqlPool = wrapPoolWithFallback(pool.promise());
    return globalForDb.mysqlPool;
  } catch {
    globalForDb.useMock = true;
    globalForDb.mysqlPool = createMockPool();
    return globalForDb.mysqlPool;
  }
}

/** Bangun INSERT dari objek field yang sudah divalidasi (nama kolom berasal dari schema di kode, bukan input). */
export async function insertRow(table: string, row: Record<string, unknown>) {
  const pool = db();
  if (globalForDb.useMock) {
    const store = getMockStore();
    const list = getMockTable(store, table);
    if (table === 'cars' && list.some((r) => r.slug === row.slug)) {
      throw Object.assign(new Error('Duplicate entry'), { code: 'ER_DUP_ENTRY' });
    }
    const now = new Date().toISOString();
    list.push({
      status: table === 'leads' ? 'baru' : undefined,
      created_at: now,
      updated_at: now,
      ...row,
    });
    return;
  }
  const cols = Object.keys(row);
  try {
    await pool.execute(
      `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
      Object.values(row) as never[],
    );
  } catch (err) {
    if (isConnError(err)) {
      globalForDb.useMock = true;
      return insertRow(table, row);
    }
    throw err;
  }
}

/** UPDATE berdasarkan id; 404 bila baris tidak ditemukan. */
export async function updateRow(table: string, id: string, row: Record<string, unknown>) {
  const pool = db();
  if (globalForDb.useMock) {
    const store = getMockStore();
    const list = getMockTable(store, table);
    const target = list.find((r) => r.id === id);
    if (!target) throw new HttpError(404, 'Data tidak ditemukan.');
    Object.assign(target, row, { updated_at: new Date().toISOString() });
    return;
  }
  const cols = Object.keys(row);
  try {
    const [res] = await pool.execute<ResultSetHeader>(
      `UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...Object.values(row), id] as never[],
    );
    if (!res.affectedRows) throw new HttpError(404, 'Data tidak ditemukan.');
  } catch (err) {
    if (isConnError(err)) {
      globalForDb.useMock = true;
      return updateRow(table, id, row);
    }
    throw err;
  }
}

export async function deleteRow(table: string, id: string) {
  const pool = db();
  if (globalForDb.useMock) {
    const store = getMockStore();
    const list = getMockTable(store, table);
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) throw new HttpError(404, 'Data tidak ditemukan.');
    list.splice(idx, 1);
    return;
  }
  try {
    const [res] = await pool.execute<ResultSetHeader>(`DELETE FROM ${table} WHERE id = ?`, [id]);
    if (!res.affectedRows) throw new HttpError(404, 'Data tidak ditemukan.');
  } catch (err) {
    if (isConnError(err)) {
      globalForDb.useMock = true;
      return deleteRow(table, id);
    }
    throw err;
  }
}
