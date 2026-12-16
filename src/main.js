import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AccountsModule } from './modules/accounts-wallet/accounts.module.js';
import { DatabaseModule } from './shared/database/database.module.js';
import { runMigrations } from './shared/database/migrate.js';
import { createDatabasePool } from './shared/database/pool.js';

async function bootstrap() {
  const port = Number(process.env.PORT ?? 3000);
  const pool = createDatabasePool();
  let app;
  try {
    await runMigrations(pool);
    app = await NestFactory.create({
      module: AppModule,
      imports: [DatabaseModule.register(pool), AccountsModule],
    }, { abortOnError: false });
    app.enableShutdownHooks();
    await app.listen(port, '0.0.0.0');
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
  console.error('PayLink API startup failed. Check configuration and database migrations.', error.code ?? '');
  process.exitCode = 1;
});
