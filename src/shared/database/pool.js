import { Logger } from '@nestjs/common';
import pg from 'pg';

export function createDatabasePool(environment = process.env) {
  const { DB_HOST, DB_PORT = '5432', DB_NAME, DB_USER, DB_PASSWORD } = environment;
  if (![DB_HOST, DB_NAME, DB_USER, DB_PASSWORD].every((setting) => setting?.trim())) {
    throw new Error('Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD before connecting to PostgreSQL');
  }

  const port = Number(DB_PORT);
  if (!/^\d+$/.test(DB_PORT) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be a TCP port from 1 to 65535');
  }

  const pool = new pg.Pool({
    host: DB_HOST,
    port,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    connectionTimeoutMillis: 5_000,
  });
  // Without this, one lost connection stops the whole process. The pool opens a new one when it needs it.
  pool.on('error', (error) => new Logger('DatabasePool').error(`A database connection was lost: ${error.message}`));
  return pool;
}
