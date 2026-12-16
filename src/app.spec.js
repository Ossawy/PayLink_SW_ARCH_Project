import 'reflect-metadata';
import { afterAll, beforeAll, expect, jest, test } from '@jest/globals';
import { Bind, Controller, Get, Logger, Module, Post } from '@nestjs/common';
import { ApiBody, ApiProperty } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import { IsNumberString, IsUUID } from 'class-validator';
import request from 'supertest';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { DatabaseModule } from './shared/database/database.module.js';
import { DomainError, ERROR_KINDS } from './shared/errors/domain-error.js';
import { validBody } from './shared/errors/valid-body.js';

class SampleDto {
  @ApiProperty({ type: String })
  @IsUUID()
  serviceId;

  @ApiProperty({ type: String })
  @IsNumberString()
  amount;
}

@Controller('sample')
class SampleController {
  @Post()
  @ApiBody({ type: SampleDto })
  @Bind(validBody(SampleDto))
  create(dto) {
    return { received: dto, isDto: dto instanceof SampleDto };
  }

  @Get('rule')
  breakRule() {
    throw new DomainError(ERROR_KINDS.RULE_VIOLATION, 'INSUFFICIENT_FUNDS', 'There is not enough money in the wallet.');
  }

  @Get('crash')
  crash() {
    throw new Error('password=secret');
  }
}

// This test needs no real database, so the pool is empty.
@Module({ imports: [AppModule, DatabaseModule.register({ end() {} })], controllers: [SampleController] })
class SampleModule {}

const validBodyValue = { serviceId: '00000000-0000-4000-8000-000000000801', amount: '50.00' };
let app;
let api;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ imports: [SampleModule] }).compile();
  app = setupApp(testingModule.createNestApplication());
  await app.init();
  api = request(app.getHttpServer());
});

afterAll(async () => {
  jest.restoreAllMocks();
  await app?.close();
});

test('the app starts with every module, and /docs opens', async () => {
  const page = await api.get('/docs/');
  const { body: document } = await api.get('/docs-json');

  expect(page.status).toBe(200);
  expect(page.text).toContain('swagger-ui');
  expect(document.info.title).toBe('PayLink API');
  expect(document.paths['/health']).toBeDefined();
  expect(Object.keys(document.components.schemas.SampleDto.properties)).toEqual(['serviceId', 'amount']);
});

test('a valid body reaches the controller as its DTO', async () => {
  const response = await api.post('/sample').send(validBodyValue);

  expect(response.status).toBe(201);
  expect(response.body).toEqual({ received: validBodyValue, isDto: true });
});

test('a bad request returns the shared error format and names each wrong field', async () => {
  const response = await api.post('/sample').send({ serviceId: 'x', amount: '50.00', role: 'Administrator' });

  expect(response.status).toBe(400);
  expect(response.body).toEqual({
    code: 'VALIDATION_FAILED',
    message: 'Some fields are missing or wrong.',
    details: { fields: { serviceId: [expect.any(String)], role: [expect.any(String)] } },
    requestId: response.headers['x-request-id'],
  });
});

test.each([
  ['a business rule', () => api.get('/sample/rule'), 422, 'INSUFFICIENT_FUNDS'],
  ['an unknown path', () => api.get('/nothing-here'), 404, 'NOT_FOUND'],
  ['broken JSON', () => api.post('/sample').type('json').send('{"serviceId":'), 400, 'BAD_REQUEST'],
  ['a body that is too large', () => api.post('/sample').send({ serviceId: 'x'.repeat(200_000) }), 413, 'REQUEST_TOO_LARGE'],
  ['a missing body', () => api.post('/sample'), 400, 'VALIDATION_FAILED'],
])('%s uses the same error format', async (name, send, status, code) => {
  const response = await send();

  expect(response.status).toBe(status);
  expect(response.body).toMatchObject({ code, message: expect.any(String), requestId: expect.any(String) });
});

test('an unexpected error is logged, but its text is not sent to the user', async () => {
  const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  const response = await api.get('/sample/crash');

  expect(response.status).toBe(500);
  expect(response.body.code).toBe('INTERNAL_ERROR');
  expect(response.text).not.toContain('secret');
  expect(log).toHaveBeenCalledWith(expect.stringContaining(response.body.requestId), expect.stringContaining('password=secret'));
});
