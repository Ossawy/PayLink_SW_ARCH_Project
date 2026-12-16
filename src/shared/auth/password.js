import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const HASH_FORMAT = /^scrypt-v1\$([0-9a-f]{32})\$([0-9a-f]{64})$/;
const DUMMY_SALT = Buffer.alloc(16);
const DUMMY_KEY = Buffer.alloc(32);

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, 32, COST);
  return `scrypt-v1$${salt.toString('hex')}$${key.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  const parsed = HASH_FORMAT.exec(storedHash ?? '');
  // Missing or unusable hashes still run scrypt to reduce account enumeration by timing.
  const salt = parsed ? Buffer.from(parsed[1], 'hex') : DUMMY_SALT;
  const expected = parsed ? Buffer.from(parsed[2], 'hex') : DUMMY_KEY;
  const actual = await deriveKey(password, salt, expected.length, COST);
  return timingSafeEqual(actual, expected) && parsed !== null;
}
