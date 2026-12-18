import 'reflect-metadata';
import net from 'node:net';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { DatabaseModule } from './shared/database/database.module.js';

let app;
let dbHealthy = true;

const fakePool = {
  async query() {
    if (!dbHealthy) throw new Error('database unavailable');
    return { rows: [{ '?column?': 1 }] };
  },
  end() {},
};

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({
    imports: [AppModule, DatabaseModule.register(fakePool)],
  }).compile();

  app = setupApp(testingModule.createNestApplication()); // with the error filter, as in main.js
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

test('GET /health/ready fails when the database is down and recovers without restarting the API', async () => {
  dbHealthy = true;
  const ok = await request(app.getHttpServer()).get('/health/ready');
  expect(ok.status).toBe(200);
  expect(ok.body).toEqual({ status: 'ready', checks: { database: 'ok', broker: 'skipped' } });

  dbHealthy = false;
  const down = await request(app.getHttpServer()).get('/health/ready');
  expect(down.status).toBe(503);
  expect(down.body).toEqual({ status: 'not_ready', checks: { database: 'down', broker: 'skipped' } });

  dbHealthy = true;
  const recovered = await request(app.getHttpServer()).get('/health/ready');
  expect(recovered.status).toBe(200);
  expect(recovered.body).toEqual({ status: 'ready', checks: { database: 'ok', broker: 'skipped' } });
});

test('GET /health/ready fails when RabbitMQ transport is enabled and the broker is unreachable', async () => {
  const previousTransport = process.env.EVENT_TRANSPORT;
  const previousUrl = process.env.RABBITMQ_URL;
  process.env.EVENT_TRANSPORT = 'rabbitmq';
  process.env.RABBITMQ_URL = 'amqp://guest:guest@127.0.0.1:1';
  try {
    const response = await request(app.getHttpServer()).get('/health/ready');
    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'not_ready', checks: { database: 'ok', broker: 'down' } });
  } finally {
    if (previousTransport === undefined) delete process.env.EVENT_TRANSPORT;
    else process.env.EVENT_TRANSPORT = previousTransport;
    if (previousUrl === undefined) delete process.env.RABBITMQ_URL;
    else process.env.RABBITMQ_URL = previousUrl;
  }
});

test('GET /health/ready fails when an open TCP port rejects AMQP handshake or credentials', async () => {
  const server = net.createServer((socket) => {
    socket.once('data', () => {
      socket.write('NOT-AMQP\r\n');
      socket.destroy();
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  const previousTransport = process.env.EVENT_TRANSPORT;
  const previousUrl = process.env.RABBITMQ_URL;
  process.env.EVENT_TRANSPORT = 'rabbitmq';
  process.env.RABBITMQ_URL = `amqp://baduser:badpass@127.0.0.1:${port}`;
  try {
    const response = await request(app.getHttpServer()).get('/health/ready');
    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'not_ready', checks: { database: 'ok', broker: 'down' } });
  } finally {
    if (previousTransport === undefined) delete process.env.EVENT_TRANSPORT;
    else process.env.EVENT_TRANSPORT = previousTransport;
    if (previousUrl === undefined) delete process.env.RABBITMQ_URL;
    else process.env.RABBITMQ_URL = previousUrl;
    await new Promise((resolve) => server.close(resolve));
  }
});
