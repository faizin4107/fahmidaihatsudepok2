import mysql from 'mysql2';
import type { Pool, ResultSetHeader } from 'mysql2/promise';
import { HttpError } from './http';

// Satu pool per proses; disimpan di globalThis agar tidak berlipat saat hot reload di mode dev.
const globalForDb = globalThis as unknown as { mysqlPool?: Pool };

export function db(): Pool {
  if (globalForDb.mysqlPool) return globalForDb.mysqlPool;
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new HttpError(503, 'Database belum dikonfigurasi. Isi DATABASE_URL di .env.local.');
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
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
  globalForDb.mysqlPool = pool.promise();
  return globalForDb.mysqlPool;
}

/** Bangun INSERT dari objek field yang sudah divalidasi (nama kolom berasal dari schema di kode, bukan input). */
export async function insertRow(table: string, row: Record<string, unknown>) {
  const cols = Object.keys(row);
  await db().execute(
    `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    Object.values(row) as never[],
  );
}

/** UPDATE berdasarkan id; 404 bila baris tidak ditemukan. */
export async function updateRow(table: string, id: string, row: Record<string, unknown>) {
  const cols = Object.keys(row);
  const [res] = await db().execute<ResultSetHeader>(
    `UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
    [...Object.values(row), id] as never[],
  );
  if (!res.affectedRows) throw new HttpError(404, 'Data tidak ditemukan.');
}

export async function deleteRow(table: string, id: string) {
  const [res] = await db().execute<ResultSetHeader>(`DELETE FROM ${table} WHERE id = ?`, [id]);
  if (!res.affectedRows) throw new HttpError(404, 'Data tidak ditemukan.');
}
