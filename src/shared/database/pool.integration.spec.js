import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { createDatabasePool } from './pool.js';

const serverUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;

(serverUrl ? describe : describe.skip)('a lost database connection', () => {
  let pool;
  let other;

  beforeAll(() => {
    const { hostname, port, pathname, username, password } = new URL(serverUrl);
    const settings = {
      DB_HOST: hostname,
      DB_PORT: port || '5432',
      DB_NAME: pathname.slice(1),
      DB_USER: username,
      DB_PASSWORD: decodeURIComponent(password) || process.env.PGPASSWORD || 'not-used',
    };
    pool = createDatabasePool(settings);
    other = createDatabasePool(settings);
  });
  afterAll(() => Promise.all([pool.end(), other.end()]));

  test('does not stop PayLink, and the next query uses a new connection', async () => {
    const { rows: [{ pid }] } = await pool.query('SELECT pg_backend_pid() AS pid');
    const lost = new Promise((resolve) => { pool.once('error', resolve); });

    await other.query('SELECT pg_terminate_backend($1)', [pid]);
    await lost;

    expect(pool.listenerCount('error')).toBe(1); // the one from createDatabasePool
    const { rows: [answer] } = await pool.query('SELECT pg_backend_pid() AS pid');
    expect(answer.pid).not.toBe(pid);
  });
});
