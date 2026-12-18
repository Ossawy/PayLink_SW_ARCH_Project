import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { loadSettings } from './shared/config/settings.js';
import { DatabaseModule } from './shared/database/database.module.js';
import { runMigrations } from './shared/database/migrate.js';
import { createDatabasePool } from './shared/database/pool.js';

async function bootstrap() {
  const settings = loadSettings(process.env);
  const pool = createDatabasePool(process.env);
  let app;
  try {
    await runMigrations(pool);
    app = await NestFactory.create({
      module: AppModule,
      imports: [DatabaseModule.register(pool)],
    }, { abortOnError: false, rawBody: true });
    setupApp(app);
    app.enableShutdownHooks();
    await app.listen(settings.port, '0.0.0.0');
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
  console.error(`PayLink API startup failed: ${error.message}`);
  process.exitCode = 1;
});
