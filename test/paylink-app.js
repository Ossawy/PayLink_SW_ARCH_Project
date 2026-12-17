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
import { AccountsService } from '../src/modules/accounts-wallet/accounts.service.js';
import { DepositService } from '../src/modules/accounts-wallet/deposit.service.js';
import { WalletService } from '../src/modules/accounts-wallet/wallet.service.js';
import { AuditService } from '../src/modules/audit/audit.service.js';
import { CatalogService } from '../src/modules/biller-catalog/catalog.service.js';
import { BillerGatewayFactory } from '../src/modules/biller-integration/index.js';
import { ElectroCoAdapter } from '../src/modules/biller-integration/electroco/index.js';
import { FeesService } from '../src/modules/fees-commissions/fees.service.js';
import { FraudService } from '../src/modules/fraud-checks/fraud.service.js';
import { AuthTokens } from '../src/shared/auth/tokens.js';
import { FakeAccountsPort, FakeCatalogPort, FakeFeesPort, FakeWalletPort } from '../src/shared/contracts/fakes.js';
import { ACCOUNTS_PORT, CATALOG_PORT, FEES_PORT, FRAUD_PORT, PAYMENT_OUTCOME_PORT, WALLET_PORT } from '../src/shared/contracts/ports.js';
import { DatabaseModule } from '../src/shared/database/database.module.js';
import { runMigrations } from '../src/shared/database/migrate.js';
import { TransactionRunner } from '../src/shared/database/transaction-runner.js';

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
 * Starts the API, PostgreSQL and the ElectroCo mock over HTTP.
 * Use runtime providers to exercise the same module bindings as the running application.
 */
export async function startPayLink({ timeoutMs = 300, funding, extraAdapters = [], useRuntimeProviders = false } = {}) {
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

  const { rows: [seed] } = await pool.query(`
    SELECT users.id AS "customerId", wallets.id AS "walletId", services.id AS "serviceId",
      services.biller_id AS "billerId", fee_rules.id AS "feeRuleId", fee_rules.version AS "feeRuleVersion"
    FROM users JOIN wallets ON wallets.owner_id = users.id,
      biller_services AS services JOIN fee_rules USING (category_id)
    WHERE users.identifier = 'demo-customer@example.test' AND services.name = 'Electricity'
  `);
  let ports = new Map();
  if (!useRuntimeProviders) {
    ports = funding === undefined ? fakePorts(seed) : await databasePorts(pool, seed, funding);
  }
  const builder = Test.createTestingModule({ imports: [AppModule, DatabaseModule.register(pool)] });
  for (const [token, provider] of ports) builder.overrideProvider(token).useValue(provider);
  if (extraAdapters.length) {
    builder.overrideProvider(BillerGatewayFactory).useValue(new BillerGatewayFactory([
      new ElectroCoAdapter({ url: billerUrl, timeoutMs }), ...extraAdapters,
    ]));
  }
  const testingModule = await builder.compile();
  const app = setupApp(testingModule.createNestApplication());
  await app.listen(0, '127.0.0.1');
  const api = request(app.getHttpServer());
  const token = await app.get(AuthTokens).issue({ id: seed.customerId, role: 'Customer' });
  const post = (path, body) => api.post(path).auth(token, { type: 'bearer' }).send(body);

  return {
    api,
    pool,
    wallet: ports.get(WALLET_PORT),
    customerId: seed.customerId,
    walletId: seed.walletId,
    serviceId: seed.serviceId,
    /** Changes what the biller does: normal, slow, refuse, broken or down. */
    setBiller: (mode, delayMs) => fetch(`${billerUrl}/control`, { method: 'POST', body: JSON.stringify({ mode, delayMs }) }),
    /** What ElectroCo knows about this payment. */
    askBiller: async (reference) => (await fetch(`${billerUrl}/v1/payments/${reference}`)).json(),
    inquire: async (serviceId = seed.serviceId, inputs = { meterNumber: '12345678' }) =>
      (await post('/inquiries', { serviceId, inputs })).body,
    pay: (inquiryId, key = randomUUID()) => post('/payments', { inquiryId }).set('Idempotency-Key', key),
    /** Runs the work that PayLink does later, as if these minutes had passed. */
    afterMinutes: (minutes) => app.get(PaymentJobs, { strict: false }).run(new Date(Date.now() + minutes * 60_000)),
    applyOutcome: (input) => app.get(PAYMENT_OUTCOME_PORT).applyOutcome(input),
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

function fakePorts(seed) {
  const catalog = new FakeCatalogPort({ id: seed.serviceId });
  catalog.service.biller = { ...catalog.service.biller, id: seed.billerId };
  const fees = new FakeFeesPort();
  const fakeQuote = fees.quote;
  fees.quote = async () => ({ ...await fakeQuote(), feeRuleId: seed.feeRuleId, feeRuleVersion: seed.feeRuleVersion });
  return new Map([
    [ACCOUNTS_PORT, new FakeAccountsPort([{ id: seed.customerId, walletId: seed.walletId }])],
    [CATALOG_PORT, catalog], [FEES_PORT, fees], [WALLET_PORT, new FakeWalletPort('1000.00')],
  ]);
}

async function databasePorts(pool, seed, funding) {
  const transactions = new TransactionRunner(pool);
  const audit = new AuditService(pool);
  const accounts = new AccountsService(pool, transactions, audit, null);
  const wallets = new WalletService(pool, audit);
  await new DepositService(transactions, wallets).deposit({ id: seed.customerId, role: 'Customer' }, {
    ownerId: seed.customerId, amount: funding, method: 'SimulatedCard', status: 'Confirmed',
  });
  return new Map([
    [ACCOUNTS_PORT, accounts], [CATALOG_PORT, new CatalogService(pool)], [FEES_PORT, new FeesService(pool)],
    [WALLET_PORT, wallets], [FRAUD_PORT, new FraudService(accounts)],
  ]);
}
