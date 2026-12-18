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
import { NotificationJobs } from '../src/modules/notifications/application/notification-jobs.js';
import { PaymentJobs } from '../src/modules/payment-processing/application/payment-jobs.js';
import { BillerGatewayFactory } from '../src/modules/biller-integration/index.js';
import { ElectroCoAdapter } from '../src/modules/biller-integration/electroco/index.js';
import { AuthTokens } from '../src/shared/auth/tokens.js';
import { FEES_PORT, PAYMENT_OUTCOME_PORT } from '../src/shared/contracts/ports.js';
import { DatabaseModule } from '../src/shared/database/database.module.js';
import { runMigrations } from '../src/shared/database/migrate.js';
import { EventBus } from '../src/shared/events/event-bus.js';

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

const BILLERS = {
  electroco: { service: 'Electricity', field: 'meterNumber', urlSetting: 'ELECTROCO_URL' },
  aquaco: { service: 'Water', field: 'accountNumber', urlSetting: 'AQUACO_URL' },
  topupnet: { service: 'Mobile Top-up', field: 'phoneNumber', urlSetting: 'TOPUPNET_URL' },
};

/**
 * Starts all of PayLink for a test: the real modules, PostgreSQL and the three biller mocks.
 * A new customer is logged in, with this funding in the wallet.
 */
export async function startPayLink({
  timeoutMs = 300, funding = '1000.00', biller = 'electroco', extraAdapters = [], callbackDelayMs = 20,
  notificationFailures = '', notificationRetryDelaysSeconds = '60,300,900',
} = {}) {
  const database = `paylink_${randomUUID().replaceAll('-', '')}`;
  await onServer(`CREATE DATABASE ${database}`);
  const url = new URL(serverUrl);
  url.pathname = database;
  const pool = new pg.Pool({ connectionString: url.href });
  await runMigrations(pool);
  await seedDevelopmentData(pool, 'fixture-password-hash');

  const callbackSecret = 'local-topupnet-callback-secret';
  const mocks = {
    electroco: createElectroCoMock(),
    aquaco: createAquaCoMock({ delayMs: 0 }),
    topupnet: createTopUpNetMock({ delayMs: 0, callbackDelayMs }),
  };
  const billerUrls = {};
  const serviceIds = {};
  for (const [name, mock] of Object.entries(mocks)) {
    mock.listen(0, '127.0.0.1');
    await once(mock, 'listening');
    billerUrls[name] = `http://127.0.0.1:${mock.address().port}`;
    process.env[BILLERS[name].urlSetting] = billerUrls[name];
    const { rows: [service] } = await pool.query('SELECT id FROM biller_services WHERE name = $1', [BILLERS[name].service]);
    serviceIds[name] = service.id;
  }
  process.env.ELECTROCO_TIMEOUT_MS = String(timeoutMs);
  process.env.BILLER_TIMEOUT_MS = String(timeoutMs);
  process.env.TOPUPNET_CALLBACK_SECRET = callbackSecret;
  process.env.SIMULATED_NOTIFICATION_FAILURES = notificationFailures;
  process.env.NOTIFICATION_RETRY_DELAYS_SECONDS = notificationRetryDelaysSeconds;

  const { rows: [support] } = await pool.query(
    "SELECT id FROM users WHERE identifier = 'demo-support@example.test'",
  );
  const { rows: [admin] } = await pool.query(
    "SELECT id FROM users WHERE identifier = 'demo-admin@example.test'",
  );
  const builder = Test.createTestingModule({ imports: [AppModule, DatabaseModule.register(pool)] });
  if (extraAdapters.length) {
    builder.overrideProvider(BillerGatewayFactory).useValue(new BillerGatewayFactory([
      new ElectroCoAdapter({ url: billerUrls.electroco, timeoutMs }), ...extraAdapters,
    ]));
  }
  const testingModule = await builder.compile();
  const app = setupApp(testingModule.createNestApplication({ rawBody: true }));
  await app.listen(0, '127.0.0.1');
  const baseUrl = `http://127.0.0.1:${app.getHttpServer().address().port}`;
  const controlBiller = (settings, name = biller) =>
    fetch(`${billerUrls[name]}/control`, { method: 'POST', body: JSON.stringify(settings) });
  await controlBiller({ callbackUrl: `${baseUrl}/callbacks/topupnet`, callbackSecret }, 'topupnet');
  const customer = request.agent(app.getHttpServer()); // remembers the login
  const post = (path, body) => customer.post(path).send(body);
  let customerToken = null;

  /** Registers a customer, logs in and tops up the wallet. The next requests are theirs. */
  async function newCustomer(money) {
    const identifier = `${randomUUID()}@example.test`;
    const credentials = { identifier, password: randomUUID() };
    await post('/auth/register', {
      ...credentials, email: identifier, phoneNumber: '+201000000000',
    }).expect(201);
    const { body } = await post('/auth/login', credentials).expect(200);
    customerToken = body.accessToken;
    customer.auth(body.accessToken, { type: 'bearer' });
    await post('/wallet/top-ups', { amount: money }).expect(201);
  }
  await newCustomer(funding);

  const tokens = app.get(AuthTokens, { strict: false });
  const supportToken = await tokens.issue({ id: support.id, role: 'Support' });
  const adminToken = await tokens.issue({ id: admin.id, role: 'Administrator' });
  const settleEvents = () => app.get(EventBus, { strict: false }).whenIdle();
  let clockOffsetMs = 0;
  const runLater = async (minutes) => {
    clockOffsetMs += minutes * 60_000;
    const now = new Date(Date.now() + clockOffsetMs);
    await app.get(PaymentJobs, { strict: false }).run(now);
    await settleEvents();
    await app.get(NotificationJobs, { strict: false }).run(now);
    await settleEvents();
    return now;
  };

  return {
    /** Requests without a login. */
    api: request(app.getHttpServer()),
    pool,
    serviceId: serviceIds[biller],
    serviceIds,
    fees: app.get(FEES_PORT, { strict: false }),
    newCustomer,
    get customerToken() { return customerToken; },
    get: (path) => customer.get(path),
    /** A login token of the demo user with this role. */
    async tokenOf(role) {
      const { rows: [{ id }] } = await pool.query("SELECT id FROM users WHERE role = $1 AND identifier LIKE 'demo-%'", [role]);
      return app.get(AuthTokens).issue({ id, role });
    },
    /** The customer's available and held money. */
    async balance() {
      const { body } = await customer.get('/wallet');
      return [body.available, body.held];
    },
    url: baseUrl,
    callbackSecret,
    supportToken,
    adminToken,
    settleEvents,
    /** More settings, such as callbackDelayMs for TopUpNet. Give a name to change another biller. */
    controlBiller,
    /** Changes what the biller does: normal, slow, refuse, broken or down. */
    setBiller: (mode, delayMs) => controlBiller({ mode, delayMs }),
    /** What ElectroCo knows about this payment. */
    askBiller: async (reference) => (await fetch(`${billerUrls.electroco}/v1/payments/${reference}`)).json(),
    inquire: async (inputs = { [BILLERS[biller].field]: '12345678' }, amount = undefined, serviceId = serviceIds[biller]) =>
      (await post('/inquiries', { serviceId, inputs, amount })).body,
    pay: (inquiryId, key = randomUUID()) => post('/payments', { inquiryId }).set('Idempotency-Key', key),
    /** Runs the work that PayLink does later, as if these minutes had passed. */
    afterMinutes: runLater,
    applyOutcome: (input) => app.get(PAYMENT_OUTCOME_PORT).applyOutcome(input),
    async notifications(reference) {
      const { rows } = await pool.query(`
        SELECT notifications.channel, notifications.status, notifications.retry_count AS "retryCount",
          notifications.template_key AS "templateKey", notifications.message_content AS "messageContent",
          notifications.first_attempt_at AS "firstAttemptAt", notifications.next_retry_at AS "nextRetryAt",
          notifications.last_error_code AS "lastErrorCode", notifications.delivered_at AS "deliveredAt"
        FROM notifications JOIN payments ON payments.id = notifications.payment_id
        WHERE payments.reference = $1 ORDER BY notifications.channel`, [reference]);
      return rows;
    },
    async statuses(reference) {
      const { rows } = await pool.query(`
        SELECT new_state FROM payment_state_history JOIN payments ON payments.id = payment_id
        WHERE reference = $1 ORDER BY sequence_number`, [reference]);
      return rows.map((row) => row.new_state);
    },
    async stop() {
      await settleEvents();
      await app.close(); // also closes the pool
      for (const mock of Object.values(mocks)) {
        mock.closeAllConnections();
        mock.close();
      }
      await onServer(`DROP DATABASE ${database}`);
    },
  };
}
