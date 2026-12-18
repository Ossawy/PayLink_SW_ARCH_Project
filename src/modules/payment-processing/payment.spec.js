import 'reflect-metadata';
import { afterAll, beforeAll, beforeEach, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { setupApp } from '../../app.setup.js';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { AuthTokens } from '../../shared/auth/tokens.js';
import {
  FakeAccountsPort, FakeCatalogPort, FakeFeesPort, FakeFraudPort, FakeTransactionRunner, FakeWalletPort,
} from '../../shared/contracts/fakes.js';
import { ACCOUNTS_PORT, CATALOG_PORT, FEES_PORT, FRAUD_PORT, WALLET_PORT } from '../../shared/contracts/ports.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { Money } from '../../shared/money/money.js';
import { InquiryRepository } from './adapters/inquiry.repository.js';
import { PaymentController } from './adapters/payment.controller.js';
import { PaymentRepository } from './adapters/payment.repository.js';
import { CreatePaymentService } from './application/create-payment.service.js';
import { PaymentDispatcher } from './application/payment-dispatcher.js';
import { PaymentQueryService } from './application/payment-query.service.js';

// The API is real. The database and Hamza's modules are fakes.
const inquiryId = '00000000-0000-4000-8000-000000000001';
const otherInquiryId = '00000000-0000-4000-8000-000000000002';
const customerId = '00000000-0000-4000-8000-000000000003';
const agentId = '00000000-0000-4000-8000-000000000004';

const inquiries = {
  owner: customerId,
  async find(tx, id) {
    return { id, customerId: this.owner, billAmount: new Money('350.00'), serviceFee: new Money('2.50'), totalAmount: new Money('352.50') };
  },
};
const payments = {
  rows: [],
  async create(tx, payment) {
    if (this.rows.some((row) => row.idempotencyKey === payment.idempotencyKey)) return null;
    this.rows.push({ ...payment, id: payment.reference, status: 'Initiated' });
    return this.rows.at(-1);
  },
  findByKey: async (tx, userId, key) => payments.rows.find((row) => row.idempotencyKey === key),
  lock: async (tx, reference) => payments.rows.find((row) => row.reference === reference),
  saveStatus: async (tx, payment, status, change) => Object.assign(payment, { status, reason: change.customerMessage }),
  activity: async () => ({ billAlreadyPaid: false, paidToday: new Money('0'), attemptsLast60s: 1 }),
  details: async (tx, reference) => payments.rows.find((row) => row.reference === reference),
};
const fraud = new FakeFraudPort();
const wallet = new FakeWalletPort();
let user;
let app;
let tokens;

const pay = async (body, key = 'key-1', path = '/payments') => {
  const call = request(app.getHttpServer()).post(path).send({ inquiryId, ...body });
  if (user) call.auth(await tokens.issue(user), { type: 'bearer' });
  if (key) call.set('Idempotency-Key', key);
  return call;
};

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({
    imports: [AuthModule],
    controllers: [PaymentController],
    providers: [
      CreatePaymentService,
      PaymentQueryService,
      { provide: CATALOG_PORT, useValue: new FakeCatalogPort() },
      { provide: PaymentDispatcher, useValue: { send: async () => {} } }, // tested in payment-outcome.spec.js
      { provide: ACCOUNTS_PORT, useValue: new FakeAccountsPort([{ id: customerId }, { id: agentId, role: 'Agent', walletId: 'wallet-2' }]) },
      { provide: FRAUD_PORT, useValue: fraud },
      { provide: WALLET_PORT, useValue: wallet },
      { provide: FEES_PORT, useValue: new FakeFeesPort() },
      { provide: InquiryRepository, useValue: inquiries },
      { provide: PaymentRepository, useValue: payments },
      { provide: TransactionRunner, useValue: new FakeTransactionRunner() },
    ],
  }).compile();
  app = setupApp(testingModule.createNestApplication());
  tokens = app.get(AuthTokens);
  await app.init();
});

afterAll(() => app?.close());

beforeEach(() => {
  user = { id: customerId, role: 'Customer' };
  inquiries.owner = customerId;
  payments.rows = [];
  fraud.result = { approved: true, reasonCode: null, message: null };
  wallet.available = new Money('1000.00');
  wallet.held = new Money('0');
});

test('a good payment holds the bill and the fee', async () => {
  const response = await pay();

  expect(response.status).toBe(201);
  expect(response.body).toMatchObject({ reference: expect.stringMatching(/^PL-/), status: 'FundsHeld', customerId });
  expect([wallet.available.toString(), wallet.held.toString()]).toEqual(['647.50', '352.50']);
});

test('a failed check is Rejected with its reason, and no money is held', async () => {
  fraud.result = { approved: false, reasonCode: 'DAILY_LIMIT', message: 'You reached your daily limit.' };

  expect((await pay()).body).toMatchObject({ status: 'Rejected', reason: 'You reached your daily limit.' });
  expect(wallet.held.toString()).toBe('0.00');
});

test('a low balance is Rejected with a clear reason', async () => {
  wallet.available = new Money('352.49');

  expect((await pay()).body).toMatchObject({ status: 'Rejected', reason: 'There is not enough money in the wallet.' });
  expect(wallet.available.toString()).toBe('352.49');
});

test('a repeated request returns the first payment and holds the money once', async () => {
  const first = await pay();
  const second = await pay();

  expect(second.body).toEqual(first.body);
  expect(payments.rows).toHaveLength(1);
  expect(wallet.held.toString()).toBe('352.50');
});

test('the same key with another bill is refused', async () => {
  await pay();
  const response = await pay({ inquiryId: otherInquiryId });

  expect([response.status, response.body.code]).toEqual([409, 'IDEMPOTENCY_KEY_REUSED']);
  expect(payments.rows).toHaveLength(1);
});

test.each([
  ['no key', () => pay({}, null), 400, 'IDEMPOTENCY_KEY_REQUIRED'],
  ['a key that is too long', () => pay({}, 'x'.repeat(256)), 400, 'IDEMPOTENCY_KEY_REQUIRED'],
  ['a wrong inquiry ID', () => pay({ inquiryId: 'x' }), 400, 'VALIDATION_FAILED'],
])('%s is refused', async (name, send, status, code) => {
  const response = await send();

  expect([response.status, response.body.code]).toEqual([status, code]);
  expect(payments.rows).toEqual([]);
});

test("nobody can pay another person's inquiry", async () => {
  inquiries.owner = 'someone-else';

  expect((await pay()).body.code).toBe('INQUIRY_NOT_FOUND');
});

test('an agent pays from the customer\'s wallet, and the commission is only saved', async () => {
  user = { id: agentId, role: 'Agent' };
  inquiries.owner = agentId;
  const response = await pay({ customerId }, 'key-1', '/agent/payments');

  expect(response.body).toMatchObject({ status: 'FundsHeld', customerId, agentId, payerWalletId: 'wallet-1' });
  expect(payments.rows[0].commissionAmount.toString()).toBe('1.00');
  expect(wallet.commission.toString()).toBe('0.00');
});

test('an agent cannot pay for an unknown customer or for another agent', async () => {
  user = { id: agentId, role: 'Agent' };
  inquiries.owner = agentId;

  expect((await pay({ customerId: inquiryId }, 'key-1', '/agent/payments')).body.code).toBe('CUSTOMER_NOT_FOUND');
  expect((await pay({ customerId: agentId }, 'key-1', '/agent/payments')).body.code).toBe('CUSTOMER_NOT_FOUND');
});

test('only an agent can use the agent endpoint', async () => {
  expect((await pay({ customerId }, 'key-1', '/agent/payments')).status).toBe(403);
});

test.each([[undefined, 401], [{ id: agentId, role: 'Agent' }, 403]])('%j cannot use the customer endpoint', async (other, status) => {
  user = other;

  expect((await pay()).status).toBe(status);
});
