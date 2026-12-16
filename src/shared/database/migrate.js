import { fileURLToPath } from 'node:url';
import { runner } from 'node-pg-migrate';

const migrationsDirectory = fileURLToPath(new URL('../../../migrations/', import.meta.url));

export async function runMigrations(pool) {
  const client = await pool.connect();
  let failed = true;
  try {
    await runner({
      dbClient: client,
      dir: migrationsDirectory,
      direction: 'up',
      migrationsTable: 'pgmigrations',
      singleTransaction: true,
      log: () => {},
    });
    failed = false;
  } finally {
    client.release(failed);
  }
}
