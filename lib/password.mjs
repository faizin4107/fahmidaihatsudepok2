// Hash password admin dengan scrypt (bawaan Node.js). Dipakai oleh aplikasi dan scripts/create-admin.mjs.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = /** @type {Buffer} */ (await scryptAsync(password, salt, 64));
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = /** @type {Buffer} */ (await scryptAsync(password, Buffer.from(salt, 'base64'), expected.length));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
