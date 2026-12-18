import 'reflect-metadata';
import { rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DatabaseModule } from './shared/database/database.module.js';
import { createDatabasePool } from './shared/database/pool.js';
import { RabbitMqBroker } from './shared/events/rabbitmq.broker.js';
import { WorkerModule } from './worker.module.js';

const HEARTBEAT_FILE = process.env.WORKER_HEARTBEAT_FILE ?? join(tmpdir(), 'paylink-worker.alive');
const HEARTBEAT_INTERVAL_MS = 5_000;

async function writeHeartbeat(pool, broker) {
  await pool.query('SELECT 1');
  if (!broker.connection) throw new Error('RabbitMQ connection is not active');
  await writeFile(HEARTBEAT_FILE, String(Date.now()), 'utf8');
}

/**
 * Separate background worker process for Notifications and Reconciliation.
 * Exposes no public HTTP endpoints and never runs database migrations.
 */
async function bootstrap() {
  // PaymentJobs (biller status re-queries) runs only in the API process.
  process.env.PAYMENT_JOBS_ENABLED ??= 'false';
  const pool = createDatabasePool();
  let app;
  let heartbeatTimer;
  try {
    app = await NestFactory.createApplicationContext({
      module: WorkerModule,
      imports: [DatabaseModule.register(pool)],
    }, { abortOnError: false });
    app.enableShutdownHooks();
    await app.init();

    const broker = app.get(RabbitMqBroker, { strict: false });
    await writeHeartbeat(pool, broker);
    heartbeatTimer = setInterval(() => {
      writeHeartbeat(pool, broker).catch(() => {});
    }, HEARTBEAT_INTERVAL_MS);
    heartbeatTimer.unref();

    const cleanup = () => {
      clearInterval(heartbeatTimer);
      rm(HEARTBEAT_FILE, { force: true }).catch(() => {});
    };
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);
  } catch (error) {
    clearInterval(heartbeatTimer);
    await rm(HEARTBEAT_FILE, { force: true }).catch(() => {});
    if (app) {
      await app.close();
    } else {
      await pool.end();
    }
    throw error;
  }
}

bootstrap().catch((error) => {
  console.error('PayLink worker startup failed. Check database and RabbitMQ configuration.', error.code ?? error.message);
  process.exitCode = 1;
});
