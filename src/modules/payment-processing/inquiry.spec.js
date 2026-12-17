import 'reflect-metadata';
import { once } from 'node:events';
import { afterAll, beforeAll, beforeEach, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { createElectroCoMock } from '../../../mocks/electroco/server.js';
import { setupApp } from '../../app.setup.js';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { AuthTokens } from '../../shared/auth/tokens.js';
import { FakeBillerGateway, FakeCatalogPort, FakeFeesPort, FakeTransactionRunner } from '../../shared/contracts/fakes.js';
import { CATALOG_PORT, FEES_PORT } from '../../shared/contracts/ports.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { Money } from '../../shared/money/money.js';
import { ElectroCoAdapter } from '../biller-integration/electroco/index.js';
import { BillerGatewayFactory } from '../biller-integration/index.js';
import { InquiryController } from './adapters/inquiry.controller.js';
import { InquiryRepository } from './adapters/inquiry.repository.js';
import { InquiryService } from './application/inquiry.service.js';

// The API and the ElectroCo mock are real. The catalog, the fees and the database are fakes.
const serviceId = '00000000-0000-4000-8000-000000000801';
const customerId = '00000000-0000-4000-8000-000000000021';
const saved = [];
let user;
let mock;
let app;
let catalog;
let tokens;

const inquire = async (body) => {
  const call = request(app.getHttpServer()).post('/inquiries').send({ serviceId, inputs: { meterNumber: '12345678' }, ...body });
  return user ? call.auth(await tokens.issue(user), { type: 'bearer' }) : call;
};

beforeAll(async () => {
  mock = createElectroCoMock().listen(0, '127.0.0.1');
  await once(mock, 'listening');
  const electroCo = new ElectroCoAdapter({ url: `http://127.0.0.1:${mock.address().port}`, timeoutMs: 1000 });
  const topUp = Object.assign(new FakeBillerGateway(), { code: 'TOPUPNET' });
  catalog = new FakeCatalogPort({ id: serviceId });

  const testingModule = await Test.createTestingModule({
    imports: [AuthModule],
    controllers: [InquiryController],
    providers: [
      InquiryService,
      { provide: CATALOG_PORT, useValue: catalog },
      { provide: FEES_PORT, useValue: new FakeFeesPort() },
      { provide: BillerGatewayFactory, useValue: new BillerGatewayFactory([electroCo, topUp]) },
      { provide: TransactionRunner, useValue: new FakeTransactionRunner() },
      { provide: InquiryRepository, useValue: { save: async (tx, inquiry) => `inquiry-${saved.push(inquiry)}` } },
    ],
  }).compile();
  app = setupApp(testingModule.createNestApplication());
  tokens = app.get(AuthTokens);
  await app.init();
});

afterAll(async () => {
  await app?.close();
  mock.closeAllConnections();
  mock.close();
});

beforeEach(() => {
  user = { id: customerId, role: 'Customer' };
  saved.length = 0;
});

test('350.00 plus a 2.50 fee shows a total of 352.50, and saves the quote', async () => {
  const response = await inquire();

  expect(response.status).toBe(201);
  expect(response.body).toEqual({
    inquiryId: 'inquiry-1', billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50', customerName: 'Mona Ahmed',
  });
  expect(saved).toEqual([expect.objectContaining({
    customerId, serviceId, accountReference: '12345678', accountInputs: { meterNumber: '12345678' },
    feeRuleId: 'fee-rule-1', feeRuleVersion: 'fake-v1', promotionId: null,
  })]);
});

test('the customer chooses the amount for a mobile top-up', async () => {
  const { service } = catalog;
  catalog.service = { ...service, biller: { ...service.biller, adapterCode: 'TOPUPNET' }, requiredInputFields: ['phoneNumber'] };

  const response = await inquire({ inputs: { phoneNumber: '01000000000' }, amount: '50' });
  catalog.service = service;

  expect(response.body).toMatchObject({ billAmount: '50.00', totalAmount: '52.50' });
});

test.each([
  ['a missing meter number', { inputs: {} }, 400, 'MISSING_INPUT'],
  ['an empty meter number', { inputs: { meterNumber: ' ' } }, 400, 'MISSING_INPUT'],
  ['a wrong service ID', { serviceId: 'x' }, 400, 'VALIDATION_FAILED'],
  ['a zero amount', { amount: '0.00' }, 400, 'VALIDATION_FAILED'],
  ['a number instead of a string', { amount: 50 }, 400, 'VALIDATION_FAILED'],
  ['an unknown service', { serviceId: '00000000-0000-4000-8000-000000000999' }, 404, 'SERVICE_NOT_AVAILABLE'],
  ['an unknown meter', { inputs: { meterNumber: '404' } }, 404, 'BILL_NOT_FOUND'],
])('%s is refused, and nothing is saved', async (name, body, status, code) => {
  const response = await inquire(body);

  expect([response.status, response.body.code]).toEqual([status, code]);
  expect(saved).toEqual([]);
});

// The bill is 350.00.
test.each([
  ['below the minimum', '350.01', null, 400],
  ['above the maximum', null, '349.99', 400],
  ['exactly the minimum', '350.00', null, 201],
  ['exactly the maximum', null, '350.00', 201],
])('a bill that is %s of the service gives the right answer', async (name, minAmount, maxAmount, status) => {
  const { service } = catalog;
  catalog.service = { ...service, minAmount: minAmount && new Money(minAmount), maxAmount: maxAmount && new Money(maxAmount) };
  const response = await inquire();
  catalog.service = service;

  expect(response.status).toBe(status);
  expect(saved).toHaveLength(status === 201 ? 1 : 0);
  if (status === 400) expect(response.body).toMatchObject({ code: 'AMOUNT_OUT_OF_RANGE', details: { minAmount, maxAmount } });
});

test('nobody can inquire without logging in', async () => {
  user = undefined;

  expect((await inquire()).status).toBe(401);
  expect(saved).toEqual([]);
});

test('when ElectroCo is down, the customer gets a clear error and nothing is saved', async () => {
  const setMode = (mode) => fetch(`http://127.0.0.1:${mock.address().port}/control`, { method: 'POST', body: JSON.stringify({ mode }) });
  await setMode('down');
  const response = await inquire();
  await setMode('normal');

  expect([response.status, response.body.code]).toEqual([503, 'BILLER_UNAVAILABLE']);
  expect(saved).toEqual([]);
});
