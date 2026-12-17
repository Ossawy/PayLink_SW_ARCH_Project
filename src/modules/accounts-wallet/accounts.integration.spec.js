import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { AppModule } from '../../app.module.js';
import { setupApp } from '../../app.setup.js';
import { hashPassword } from '../../shared/auth/password.js';
import { AuthTokens, Role } from '../../shared/auth/tokens.js';
import { ACCOUNTS_PORT, AUDIT_PORT } from '../../shared/contracts/ports.js';
import { DatabaseModule } from '../../shared/database/database.module.js';
import { runMigrations } from '../../shared/database/migrate.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { AccountsWalletModule } from './index.js';

const databaseUrl = process.env.PAYLINK_H2_TEST_DATABASE_URL;
const integration = databaseUrl ? describe : describe.skip;
const password = 'disposable test password phrase';

integration('H2 HTTP and PostgreSQL contracts', () => {
  let pool;
  let app;
  let http;
  let adminToken;
  let supportToken;
  let adminId;

  function accountsPort() {
    return app.select(AccountsWalletModule).get(ACCOUNTS_PORT, { strict: true });
  }

  async function register(name) {
    const identifier = `${name}@example.test`;
    const response = await http.post('/auth/register').send({ identifier, password }).expect(201);
    return response.body.id;
  }

  async function staffToken(role, passwordHash) {
    const { rows: [staff] } = await pool.query(`
      INSERT INTO users (identifier, password_hash, role, verification_level)
      VALUES ($1, $2, $3, 'Basic') RETURNING id, role
    `, [`${role.toLowerCase()}@example.test`, passwordHash, role]);
    return { id: staff.id, token: await app.get(AuthTokens).issue(staff) };
  }

  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5_000 });
    const { rows: [schema] } = await pool.query(
      "SELECT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public') AS has_tables",
    );
    if (schema.has_tables) {
      throw new Error('Use a separate empty database for PAYLINK_H2_TEST_DATABASE_URL');
    }
    await runMigrations(pool);
    const setup = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule.register(pool)],
    }).compile();
    app = setupApp(setup.createNestApplication({ logger: false }));
    await app.init();
    http = request(app.getHttpServer());

    const passwordHash = await hashPassword(password);
    const admin = await staffToken(Role.Administrator, passwordHash);
    adminId = admin.id;
    adminToken = admin.token;
    supportToken = (await staffToken(Role.Support, passwordHash)).token;
  }, 20_000);

  afterAll(async () => {
    if (app) {
      await app.close();
    } else {
      await pool?.end();
    }
  });

  test('registers an empty EGP wallet once and rejects invalid or privileged fields', async () => {
    await http.post('/auth/register').send({ identifier: 'short', password: 'short' }).expect(400);
    await http.post('/auth/register').send({ identifier: 'staff', password, role: Role.Administrator }).expect(400);
    await http.post('/auth/register').send({ identifier: 'invalid-contact', password, phoneNumber: 'abc' }).expect(400);

    const body = { identifier: 'race@example.test', password, email: 'notify@example.test', phoneNumber: '+201012345678' };
    const replies = await Promise.all([
      http.post('/auth/register').send(body),
      http.post('/auth/register').send({ ...body, identifier: 'RACE@example.test' }),
    ]);
    expect(replies.map(({ status }) => status).sort()).toEqual([201, 409]);
    const customer = replies.find(({ status }) => status === 201).body;
    expect(customer).toMatchObject({ role: Role.Customer, verificationLevel: 'Basic', blocked: false });
    expect(customer).not.toHaveProperty('password');
    expect(customer).not.toHaveProperty('passwordHash');

    const { rows } = await pool.query(`
      SELECT currency, (SELECT count(*) FROM ledger_entries WHERE wallet_id = wallets.id) AS movements
      FROM wallets WHERE owner_id = $1
    `, [customer.id]);
    expect(rows).toEqual([{ currency: 'EGP', movements: '0' }]);
    const account = await app.get(TransactionRunner).run((tx) => (
      accountsPort().getAccount(tx, customer.id, { lock: true })
    ));
    const { rows: [wallet] } = await pool.query('SELECT id FROM wallets WHERE owner_id = $1', [customer.id]);
    expect(account.walletId).toBe(wallet.id);
    await expect(accountsPort().getContact(customer.id)).resolves.toEqual({
      email: 'notify@example.test', phoneNumber: '+201012345678',
    });
  });

  test('logs in, rejects invalid credentials and returns only the authenticated profile', async () => {
    const id = await register('profile');
    const valid = await http.post('/auth/login').send({ identifier: 'PROFILE@example.test', password }).expect(200);
    const wrong = await http.post('/auth/login').send({ identifier: 'profile@example.test', password: 'wrong' }).expect(401);
    const missing = await http.post('/auth/login').send({ identifier: 'missing@example.test', password }).expect(401);
    expect(wrong.body.message).toBe(missing.body.message);

    await http.get('/accounts/me').expect(401);
    await http.get('/accounts/me').auth('invalid', { type: 'bearer' }).expect(401);
    const profile = await http.get('/accounts/me').query({ id: adminId })
      .auth(valid.body.accessToken, { type: 'bearer' }).expect(200);
    expect(profile.body).toEqual({
      id, identifier: 'profile@example.test', role: Role.Customer, verificationLevel: 'Basic',
      email: null, phoneNumber: null, blocked: false, manualBlocked: false, blockedUntil: null,
    });
    await http.get('/wallet').expect(401);
    const wallet = await http.get('/wallet').auth(valid.body.accessToken, { type: 'bearer' }).expect(200);
    expect(wallet.body).toMatchObject({ currency: 'EGP', available: '0.00', held: '0.00' });
    const history = await http.get('/wallet/transactions').auth(valid.body.accessToken, { type: 'bearer' }).expect(200);
    expect(history.body).toEqual([]);
    await http.get('/admin/audit-logs').auth(valid.body.accessToken, { type: 'bearer' }).expect(403);
    await http.post(`/admin/accounts/${id}/verify`).auth(valid.body.accessToken, { type: 'bearer' }).expect(403);
  });

  test('enforces roles and preserves temporary blocks after support unblocks the account', async () => {
    const id = await register('review');
    const reason = { reason: 'Support investigation' };
    await http.post(`/admin/accounts/${id}/verify`).auth(supportToken, { type: 'bearer' }).expect(403);
    await http.post(`/support/accounts/${id}/block`).auth(adminToken, { type: 'bearer' }).send(reason).expect(403);
    await http.post('/admin/accounts/invalid/verify').auth(adminToken, { type: 'bearer' }).expect(400);
    await http.post(`/admin/accounts/${randomUUID()}/verify`).auth(adminToken, { type: 'bearer' }).expect(404);
    await http.post(`/admin/accounts/${id}/verify`).auth(adminToken, { type: 'bearer' }).expect(200);
    const blocked = await http.post(`/support/accounts/${id}/block`).auth(supportToken, { type: 'bearer' })
      .send(reason).expect(200);
    expect(blocked.body).toMatchObject({ blocked: true, manualBlocked: true, blockedUntil: null });

    const accounts = accountsPort();
    const transactions = app.get(TransactionRunner);
    const deadline = new Date(Date.now() + 60_000);
    const temporary = await transactions.run((tx) => accounts.blockTemporarily(tx, id, deadline, 'Velocity limit'));
    expect(temporary).toMatchObject({ blocked: true, manualBlocked: true, blockedUntil: deadline });
    await transactions.run((tx) => accounts.blockTemporarily(tx, id, new Date(deadline - 10_000), 'Shorter attempt'));

    const unblocked = await http.post(`/support/accounts/${id}/unblock`).auth(supportToken, { type: 'bearer' })
      .send(reason).expect(200);
    expect(unblocked.body).toMatchObject({ blocked: true, manualBlocked: false, blockedUntil: deadline.toISOString() });
    const login = await http.post('/auth/login').send({ identifier: 'review@example.test', password }).expect(200);
    const profile = await http.get('/accounts/me').auth(login.body.accessToken, { type: 'bearer' }).expect(200);
    expect(profile.body).toMatchObject({ verificationLevel: 'Verified', blocked: true });

    await http.get('/admin/audit-logs').expect(401);
    await http.get('/admin/audit-logs').auth(supportToken, { type: 'bearer' }).expect(403);
    await http.get('/admin/audit-logs?limit=101').auth(adminToken, { type: 'bearer' }).expect(400);
    const log = await http.get('/admin/audit-logs').query({ actorId: adminId, action: 'AccountVerified', limit: 1 })
      .auth(adminToken, { type: 'bearer' }).expect(200);
    expect(log.body).toEqual([expect.objectContaining({ actorId: adminId, action: 'AccountVerified', entityReference: id })]);
    const { rows } = await pool.query('SELECT action, system_actor FROM audit_logs WHERE entity_reference = $1', [id]);
    expect(rows.map(({ action }) => action).sort()).toEqual([
      'AccountBlocked', 'AccountRegistered', 'AccountTemporarilyBlocked', 'AccountUnblocked', 'AccountVerified',
    ]);
    expect(rows.find(({ action }) => action === 'AccountTemporarilyBlocked').system_actor).toBe('FraudChecks');
  });

  test('rolls back both an account change and its audit on the caller transaction', async () => {
    const id = await register('rollback');
    const transactions = app.get(TransactionRunner);
    const accounts = accountsPort();
    const audit = app.get(AUDIT_PORT);
    const failure = new Error('intentional rollback');

    await expect(transactions.run(async (tx) => {
      await accounts.blockTemporarily(tx, id, new Date(Date.now() + 120_000), 'Test rollback');
      await audit.record(tx, {
        actorType: 'System', action: 'RollbackProbe', entityType: 'Account', entityReference: id, reason: 'Test rollback',
      });
      throw failure;
    })).rejects.toBe(failure);
    const persisted = await transactions.run((tx) => accounts.getAccount(tx, id, { lock: true }));
    expect(persisted).toMatchObject({ blocked: false, blockedUntil: null });
    const { rows } = await pool.query('SELECT action FROM audit_logs WHERE entity_reference = $1', [id]);
    expect(rows).toEqual([{ action: 'AccountRegistered' }]);
  });

  test('credits confirmed top-ups once and restricts cash deposits to agents', async () => {
    const customerId = await register('deposit');
    const { token: agent } = await staffToken(Role.Agent, await hashPassword(password));
    const login = await http.post('/auth/login').send({ identifier: 'deposit@example.test', password }).expect(200);
    const customer = login.body.accessToken;
    const topUp = (body) => http.post('/wallet/top-ups').auth(customer, { type: 'bearer' }).send(body);
    const cash = (token) => http.post('/agent/cash-deposits').auth(token, { type: 'bearer' })
      .send({ customerId, amount: '20.00' });

    await topUp({ amount: '50.001' }).expect(400);
    const [confirmed, replay] = await Promise.all([
      topUp({ amount: '50' }).set('Idempotency-Key', 'card-1').expect(201),
      topUp({ amount: '50.00' }).set('Idempotency-Key', 'card-1').expect(201),
    ]);
    expect(replay.body).toEqual(confirmed.body);
    await topUp({ amount: '51' }).set('Idempotency-Key', 'card-1').expect(409);
    const declined = await topUp({ amount: '15', simulateDecline: true }).expect(201);
    expect(declined.body.status).toBe('Rejected');
    await cash(customer).expect(403);
    await cash(agent).expect(201);

    const wallet = await http.get('/wallet').auth(customer, { type: 'bearer' }).expect(200);
    expect(wallet.body).toMatchObject({ available: '70.00', held: '0.00' });
    const history = await http.get('/wallet/transactions').auth(customer, { type: 'bearer' }).expect(200);
    expect(history.body).toHaveLength(3);
    expect(history.body).toContainEqual(expect.objectContaining({
      reference: declined.body.reference, availableDelta: '0.00', status: 'Rejected',
    }));
  });

  test('administrators manage catalog entries and disabled billers disappear from new payments', async () => {
    const { rows: [category] } = await pool.query("INSERT INTO service_categories (name,active) VALUES ('Test electricity',true) RETURNING id");
    const biller = { code: 'CATALOG_TEST', name: 'Catalog test biller', adapterCode: 'ELECTROCO', reason: 'Catalog test' };
    await http.post('/admin/billers').auth(supportToken, { type: 'bearer' }).send(biller).expect(403);
    const { body: created } = await http.post('/admin/billers').auth(adminToken, { type: 'bearer' }).send(biller).expect(201);
    const { body: service } = await http.post(`/admin/billers/${created.id}/services`)
      .auth(adminToken, { type: 'bearer' }).send({
        categoryId: category.id, name: 'Test plan', requiredInputFields: ['meterNumber'], reason: 'Open catalog',
      }).expect(201);
    const detail = await http.get(`/billers/${created.id}`).expect(200);
    expect(detail.body.services).toEqual([expect.objectContaining({ id: service.id, requiredInputFields: ['meterNumber'] })]);
    await http.patch(`/admin/services/${service.id}`).auth(adminToken, { type: 'bearer' })
      .send({ active: false, reason: 'Plan withdrawn' }).expect(200);
    const updated = await http.get(`/billers/${created.id}`).expect(200);
    expect(updated.body.services).toEqual([]);
    await http.patch(`/admin/billers/${created.id}`).auth(adminToken, { type: 'bearer' })
      .send({ active: false, reason: 'Biller withdrawn' }).expect(200);
    await http.get(`/billers/${created.id}`).expect(404);
    const { body: list } = await http.get('/billers').expect(200);
    expect(list.some(({ id }) => id === created.id)).toBe(false);
  });
});
