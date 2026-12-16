import 'reflect-metadata';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module.js';
import { DatabaseModule } from './shared/database/database.module.js';

let app;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({
    imports: [AppModule, DatabaseModule.register({ end() {} })], // no real database here
  }).compile();

  app = testingModule.createNestApplication();
  await app.init();
});

afterAll(async () => {
  await app?.close();
});

test('GET /health reports that the API is running', async () => {
  const response = await request(app.getHttpServer()).get('/health');

  expect(response.status).toBe(200);
  expect(response.headers['content-type']).toMatch(/^application\/json\b/);
  expect(response.body).toEqual({ status: 'ok' });
});
