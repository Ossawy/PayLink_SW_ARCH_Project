import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DatabaseModule } from './shared/database/database.module.js';
import { createDatabasePool } from './shared/database/pool.js';
import { WorkerModule } from './worker.module.js';

/**
 * Separate background worker process for Notifications and Reconciliation.
 * Exposes no public HTTP endpoints and never runs database migrations.
 */
async function bootstrap() {
  // PaymentJobs (biller status re-queries) runs only in the API process.
  process.env.PAYMENT_JOBS_ENABLED ??= 'false';
  const pool = createDatabasePool();
  let app;
  try {
    app = await NestFactory.createApplicationContext({
      module: WorkerModule,
      imports: [DatabaseModule.register(pool)],
    }, { abortOnError: false });
    app.enableShutdownHooks();
    await app.init();
  } catch (error) {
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
