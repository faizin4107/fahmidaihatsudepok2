// Membuat akun admin baru, atau mengganti password bila email sudah ada.
// Pakai: npm run admin:create -- admin@domain.com "password-kuat"
import { randomUUID } from 'node:crypto';
import mysql from 'mysql2/promise';
import { hashPassword } from '../lib/password.mjs';

const [emailArg, password] = process.argv.slice(2);
const email = String(emailArg || '').trim().toLowerCase();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
  console.error('Pakai: npm run admin:create -- admin@domain.com "password-kuat"');
  process.exit(1);
}
if (password.length < 10) {
  console.error('Password minimal 10 karakter.');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL belum diisi di .env.local.');
  process.exit(1);
}

const conn = await mysql.createConnection(process.env.DATABASE_URL);
try {
  const hash = await hashPassword(password);
  await conn.execute(
    'INSERT INTO admin_users (id, email, password_hash) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
    [randomUUID(), email, hash],
  );
  // Ganti password → logout semua sesi lama akun ini.
  await conn.execute('DELETE s FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id WHERE u.email = ?', [email]);
  console.log(`Admin ${email} siap dipakai untuk login di /admin.`);
} finally {
  await conn.end();
}
