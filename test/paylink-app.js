import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { createElectroCoMock } from '../mocks/electroco/server.js';
import { seedDevelopmentData } from '../scripts/seed.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PaymentJobs } from '../src/modules/payment-processing/application/payment-jobs.js';
import { FakeCatalogPort, FakeFeesPort } from '../src/shared/contracts/fakes.js';
import { CATALOG_PORT, FEES_PORT } from '../src/shared/contracts/ports.js';
import { DatabaseModule } from '../src/shared/database/database.module.js';
import { runMigrations } from '../src/shared/database/migrate.js';

/** The PostgreSQL server from CI. Each test file creates its own database there. */
export const serverUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;

async function onServer(sql) {
  const client = new pg.Client({ connectionString: serverUrl });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

/**
 * Starts all of PayLink for a test: the real API, login, wallet, PostgreSQL and the ElectroCo mock.
 * The catalog and the fees are still stand-ins. Delete them here when Hamza's modules are merged.
 * A new customer with 1000.00 EGP is logged in.
 */
export async function startPayLink({ timeoutMs = 300 } = {}) {
  const database = `paylink_${randomUUID().replaceAll('-', '')}`;
  await onServer(`CREATE DATABASE ${database}`);
  const url = new URL(serverUrl);
  url.pathname = database;
  const pool = new pg.Pool({ connectionString: url.href });
  await runMigrations(pool);
  await seedDevelopmentData(pool, 'fixture-password-hash');

  const mock = createElectroCoMock().listen(0, '127.0.0.1');
  await once(mock, 'listening');
  const billerUrl = `http://127.0.0.1:${mock.address().port}`;
  process.env.ELECTROCO_URL = billerUrl;
  process.env.ELECTROCO_TIMEOUT_MS = String(timeoutMs);

  // Stand-ins that use the IDs from the seed data.
  const { rows: [seed] } = await pool.query(`
    SELECT services.id AS "serviceId", services.biller_id AS "billerId",
      fee_rules.id AS "feeRuleId", fee_rules.version AS "feeRuleVersion"
    FROM biller_services AS services JOIN fee_rules USING (category_id)
    WHERE services.name = 'Electricity'
  `);
  const catalog = new FakeCatalogPort({ id: seed.serviceId });
  catalog.service.biller = { ...catalog.service.biller, id: seed.billerId };
  const fees = new FakeFeesPort();
  const fakeQuote = fees.quote;
  fees.quote = async () => ({ ...await fakeQuote(), feeRuleId: seed.feeRuleId, feeRuleVersion: seed.feeRuleVersion });

  const testingModule = await Test.createTestingModule({ imports: [AppModule, DatabaseModule.register(pool)] })
    .overrideProvider(CATALOG_PORT).useValue(catalog)
    .overrideProvider(FEES_PORT).useValue(fees)
    .compile();
  const app = setupApp(testingModule.createNestApplication());
  await app.listen(0, '127.0.0.1');
  const api = request.agent(app.getHttpServer()); // remembers the login
  const post = (path, body) => api.post(path).send(body);

  /** Registers a customer, puts money in the wallet and logs in. The next requests are theirs. */
  async function newCustomer(money) {
    const login = { identifier: `${randomUUID()}@example.test`, password: randomUUID() };
    const { body: customer } = await post('/auth/register', login);
    // Saved directly, because POST /wallet/top-ups is not merged yet (#157).
    await pool.query(`
      WITH topup AS (
        INSERT INTO wallet_topups (wallet_id, reference, amount, method, status)
        SELECT id, $2, $3, 'SimulatedCard', 'Confirmed' FROM wallets WHERE owner_id = $1 RETURNING *
      )
      INSERT INTO ledger_entries (wallet_id, wallet_topup_id, operation_key, movement_type, amount, available_delta, held_delta, transaction_reference)
      SELECT wallet_id, id, reference, 'WalletTopUp', amount, amount, 0, reference FROM topup`, [customer.id, randomUUID(), money]);
    const { body } = await post('/auth/login', login);
    api.auth(body.accessToken, { type: 'bearer' });
  }
  await newCustomer('1000.00');

  return {
    pool,
    fees,
    newCustomer,
    /** A request without a login. */
    asGuest: (path) => request(app.getHttpServer()).post(path),
    /** The customer's available and held money. */
    async balance() {
      const { body } = await api.get('/wallet');
      return [body.available, body.held];
    },
    /** Changes what the biller does: normal, slow, refuse, broken or down. */
    setBiller: (mode, delayMs) => fetch(`${billerUrl}/control`, { method: 'POST', body: JSON.stringify({ mode, delayMs }) }),
    /** What ElectroCo knows about this payment. */
    askBiller: async (reference) => (await fetch(`${billerUrl}/v1/payments/${reference}`)).json(),
    inquire: async () => (await post('/inquiries', { serviceId: seed.serviceId, inputs: { meterNumber: '12345678' } })).body,
    pay: (inquiryId, key = randomUUID()) => post('/payments', { inquiryId }).set('Idempotency-Key', key),
    /** Runs the work that PayLink does later, as if these minutes had passed. */
    afterMinutes: (minutes) => app.get(PaymentJobs, { strict: false }).run(new Date(Date.now() + minutes * 60_000)),
    async statuses(reference) {
      const { rows } = await pool.query(`
        SELECT new_state FROM payment_state_history JOIN payments ON payments.id = payment_id
        WHERE reference = $1 ORDER BY sequence_number`, [reference]);
      return rows.map((row) => row.new_state);
    },
    async stop() {
      await app.close(); // also closes the pool
      mock.closeAllConnections();
      mock.close();
      await onServer(`DROP DATABASE ${database}`);
    },
  };
}
