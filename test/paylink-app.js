import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { createAquaCoMock } from '../mocks/aquaco/server.js';
import { createElectroCoMock } from '../mocks/electroco/server.js';
import { createTopUpNetMock } from '../mocks/topupnet/server.js';
import { seedDevelopmentData } from '../scripts/seed.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { ADAPTER_CODE } from '../src/shared/contracts/data-shapes.js';
import { PaymentJobs } from '../src/modules/payment-processing/application/payment-jobs.js';
import { EventBus } from '../src/shared/events/event-bus.js';
import { FakeAccountsPort, FakeCatalogPort, FakeFeesPort, FakeWalletPort } from '../src/shared/contracts/fakes.js';
import { ACCOUNTS_PORT, CATALOG_PORT, FEES_PORT, WALLET_PORT } from '../src/shared/contracts/ports.js';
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
 * Starts all of PayLink for a test: the real API, PostgreSQL and the ElectroCo mock over HTTP.
 * The login, accounts, catalog, fees and wallet are stand-ins. When Hamza's modules are merged,
 * delete the stand-ins here. The tests should not need to change.
 */
export async function startPayLink({ timeoutMs = 300, biller = 'electroco', callbackDelayMs = 20 } = {}) {
  const database = `paylink_${randomUUID().replaceAll('-', '')}`;
  await onServer(`CREATE DATABASE ${database}`);
  const url = new URL(serverUrl);
  url.pathname = database;
  const pool = new pg.Pool({ connectionString: url.href });
  await runMigrations(pool);
  await seedDevelopmentData(pool, 'fixture-password-hash');

  const aquaco = biller === 'aquaco';
  const topupnet = biller === 'topupnet';
  const mock = (aquaco ? createAquaCoMock({ delayMs: 0 })
    : topupnet ? createTopUpNetMock({ delayMs: 0, callbackDelayMs })
      : createElectroCoMock()).listen(0, '127.0.0.1');
  await once(mock, 'listening');
  const billerUrl = `http://127.0.0.1:${mock.address().port}`;
  const callbackSecret = 'local-topupnet-callback-secret';
  if (aquaco) {
    process.env.AQUACO_URL = billerUrl;
    process.env.BILLER_TIMEOUT_MS = String(timeoutMs);
  } else if (topupnet) {
    process.env.TOPUPNET_URL = billerUrl;
    process.env.BILLER_TIMEOUT_MS = String(timeoutMs);
    process.env.TOPUPNET_CALLBACK_SECRET = callbackSecret;
  } else {
    process.env.ELECTROCO_URL = billerUrl;
    process.env.ELECTROCO_TIMEOUT_MS = String(timeoutMs);
  }

  // Stand-ins that use the IDs from the seed data.
  const serviceName = aquaco ? 'Water' : topupnet ? 'Mobile Top-up' : 'Electricity';
  const inputField = aquaco ? 'accountNumber' : topupnet ? 'phoneNumber' : 'meterNumber';
  const billerCode = aquaco ? 'AQUACO' : topupnet ? 'TOPUPNET' : 'ELECTROCO';
  const billerName = aquaco ? 'AquaCo' : topupnet ? 'TopUpNet' : 'ElectroCo';
  const adapterCode = aquaco ? ADAPTER_CODE.AQUACO : topupnet ? ADAPTER_CODE.TOPUPNET : ADAPTER_CODE.ELECTROCO;
  const { rows: [seed] } = await pool.query(`
    SELECT users.id AS "customerId", wallets.id AS "walletId", services.id AS "serviceId",
      services.biller_id AS "billerId", fee_rules.id AS "feeRuleId", fee_rules.version AS "feeRuleVersion"
    FROM users JOIN wallets ON wallets.owner_id = users.id,
      biller_services AS services JOIN fee_rules USING (category_id)
    WHERE users.identifier = 'demo-customer@example.test' AND services.name = $1
  `, [serviceName]);
  const wallet = new FakeWalletPort('1000.00');
  const catalog = new FakeCatalogPort({
    id: seed.serviceId, name: serviceName, requiredInputFields: [inputField],
  });
  catalog.service.biller = {
    ...catalog.service.biller,
    id: seed.billerId, code: billerCode, name: billerName, adapterCode,
  };
  const fees = new FakeFeesPort();
  const fakeQuote = fees.quote;
  fees.quote = async () => ({ ...await fakeQuote(), feeRuleId: seed.feeRuleId, feeRuleVersion: seed.feeRuleVersion });

  const testingModule = await Test.createTestingModule({ imports: [AppModule, DatabaseModule.register(pool)] })
    .overrideProvider(ACCOUNTS_PORT).useValue(new FakeAccountsPort([{ id: seed.customerId, walletId: seed.walletId }]))
    .overrideProvider(CATALOG_PORT).useValue(catalog)
    .overrideProvider(FEES_PORT).useValue(fees)
    .overrideProvider(WALLET_PORT).useValue(wallet)
    .compile();
  const app = setupApp(testingModule.createNestApplication({ rawBody: true }));
  app.use((req, res, next) => {
    req.user = { id: seed.customerId, role: 'Customer' };
    next();
  });
  await app.listen(0, '127.0.0.1');
  const baseUrl = `http://127.0.0.1:${app.getHttpServer().address().port}`;
  const controlBiller = (settings) => fetch(`${billerUrl}/control`, { method: 'POST', body: JSON.stringify(settings) });
  if (topupnet) {
    await controlBiller({ callbackUrl: `${baseUrl}/callbacks/topupnet`, callbackSecret });
  }
  const post = (path, body) => request(app.getHttpServer()).post(path).send(body);

  return {
    pool,
    wallet,
    url: baseUrl,
    callbackSecret,
    /** Changes what the biller does: normal, slow, refuse or broken. */
    setBiller: (mode, delayMs) => controlBiller({ mode, delayMs }),
    /** More settings for the TopUpNet mock, such as callbackDelayMs or callbackUrl. */
    controlBiller,
    /** What ElectroCo knows about this payment. */
    askBiller: async (reference) => (await fetch(`${billerUrl}/v1/payments/${reference}`)).json(),
    inquire: async (inputs = { [inputField]: '12345678' }, amount) => (await post('/inquiries', {
      serviceId: seed.serviceId, inputs, ...(amount === undefined ? {} : { amount }),
    })).body,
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
      await app.get(EventBus, { strict: false }).whenIdle();
      await app.close(); // also closes the pool
      mock.closeAllConnections();
      mock.close();
      await onServer(`DROP DATABASE ${database}`);
    },
  };
}
