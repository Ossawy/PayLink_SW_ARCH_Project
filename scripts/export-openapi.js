import 'reflect-metadata';
import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '../dist/app.module.js';
import { apiDescription } from '../dist/app.setup.js';
import { DatabaseModule } from '../dist/shared/database/database.module.js';

// Writes the /docs description to docs/openapi.json, without a database: npm run openapi
process.env.NODE_ENV ??= 'development'; // only the descriptions are read, so the local settings are enough
const noDatabase = { query: () => Promise.reject(new Error('No database while exporting')), end: async () => {} };
const app = await NestFactory.create({ module: AppModule, imports: [DatabaseModule.register(noDatabase)] }, { logger: ['error'], abortOnError: false });
const document = SwaggerModule.createDocument(app, apiDescription);
await writeFile(new URL('../docs/openapi.json', import.meta.url), `${JSON.stringify(document, null, 2)}\n`);
await app.close();
console.log(`docs/openapi.json lists ${Object.values(document.paths).flatMap(Object.keys).length} endpoints.`);
