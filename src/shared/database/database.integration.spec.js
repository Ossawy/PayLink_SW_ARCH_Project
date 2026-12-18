import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { runner } from 'node-pg-migrate';
import pg from 'pg';
import { seedDevelopmentData } from '../../../scripts/seed.js';
import { findAccount } from '../../modules/accounts-wallet/accounts.repository.js';
import { DepositService } from '../../modules/accounts-wallet/deposit.service.js';
import { WalletService } from '../../modules/accounts-wallet/wallet.service.js';
import { AuditService } from '../../modules/audit/audit.service.js';
import { FeesService } from '../../modules/fees-commissions/fees.service.js';
import { AccountsService } from '../../modules/accounts-wallet/accounts.service.js';
import { FraudService } from '../../modules/fraud-checks/fraud.service.js';
import { Money } from '../money/money.js';
import { runMigrations } from './migrate.js';
import { TransactionRunner } from './transaction-runner.js';

const databaseUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;
const integration = databaseUrl ? describe : describe.skip;
const migrationsDir = new URL('../../../migrations/', import.meta.url);
const migrationCount = readdirSync(fileURLToPath(migrationsDir)).filter((name) => name.endsWith('.sql')).length;

const baseTables = [
  'audit_logs', 'biller_services', 'billers', 'fee_rules', 'fund_holds', 'ledger_entries',
  'limit_rules', 'payment_financial_records', 'promotions', 'service_categories', 'users',
  'wallet_topups', 'wallets',
];
const participantTables = [
  'bill_inquiries', 'biller_callbacks', 'notifications', 'outbox_events', 'payment_retries',
  'payment_state_history', 'payments', 'reconciliation_reports', 'reconciliation_results', 'settlement_records',
];

async function tableNames(pool) {
  const { rows } = await pool.query(`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> 'pgmigrations' ORDER BY tablename
  `);
  return rows.map(({ tablename }) => tablename).sort();
}

async function seedSnapshot(pool) {
  const { rows: [snapshot] } = await pool.query(`
    SELECT (SELECT jsonb_agg(to_jsonb(billers) ORDER BY code) FROM billers) AS billers,
      (SELECT jsonb_agg(to_jsonb(biller_services) ORDER BY name) FROM biller_services) AS services,
      (SELECT jsonb_agg(to_jsonb(service_categories) ORDER BY name) FROM service_categories) AS categories,
      (SELECT jsonb_agg(to_jsonb(fee_rules) ORDER BY category_id) FROM fee_rules) AS fees,
      (SELECT jsonb_agg(to_jsonb(limit_rules) || jsonb_build_object(
        'daily_limit', daily_limit::text,
        'minimum_amount', minimum_amount::text,
        'maximum_amount', maximum_amount::text
      ) ORDER BY verification_level) FROM limit_rules) AS limits,
      (SELECT jsonb_agg(to_jsonb(promotions) ORDER BY id) FROM promotions) AS promotions,
      (SELECT jsonb_agg(role ORDER BY role) FROM users WHERE identifier LIKE 'demo-%@example.test') AS roles,
      (SELECT jsonb_agg(identifier ORDER BY identifier) FROM users JOIN wallets ON wallets.owner_id = users.id
       WHERE identifier LIKE 'demo-%@example.test') AS wallet_owners
  `);
  return snapshot;
}

async function createPaymentFixture(pool, fixture = 'payment-fixture', owner = 'demo-customer@example.test') {
  const { rows: [inquiry] } = await pool.query(`
    INSERT INTO bill_inquiries
      (customer_id, service_id, fee_rule_id, fee_rule_version, account_reference, account_inputs,
       bill_amount, quoted_fee, total_amount)
    SELECT users.id, services.id, fee_rules.id, fee_rules.version, 'meter-fixture', '{}', 100.00, 2.50, 102.50
    FROM users
    CROSS JOIN biller_services AS services
    JOIN fee_rules ON fee_rules.category_id = services.category_id
    WHERE users.identifier = $1 AND services.name = $2
    RETURNING *
  `, [owner, 'Electricity']);

  const insertPayment = (reference, idempotencyKey = fixture) => pool.query(`
    INSERT INTO payments
      (reference, customer_id, initiated_by_id, payer_wallet_id, inquiry_id, service_id,
       fee_rule_id, fee_rule_version, bill_amount, service_fee, total_amount, commission_amount,
       status, idempotency_key, request_fingerprint)
    SELECT $1, inquiry.customer_id, inquiry.customer_id, wallets.id, inquiry.id, inquiry.service_id,
      inquiry.fee_rule_id, inquiry.fee_rule_version, inquiry.bill_amount, inquiry.quoted_fee,
      inquiry.total_amount, 0, 'Initiated', $3, 'fixture'
    FROM bill_inquiries AS inquiry JOIN wallets ON wallets.owner_id = inquiry.customer_id
    WHERE inquiry.id = $2
    RETURNING id, customer_id, payer_wallet_id, total_amount
  `, [reference, inquiry.id, idempotencyKey]);

  const { rows: [payment] } = await insertPayment(fixture);
  return { payment, insertPayment };
}

async function createFundedPaymentFixture(pool, fixture) {
  const owner = `${fixture}@example.test`;
  const { rows: [customer] } = await pool.query(`
    INSERT INTO users (identifier, password_hash, role, verification_level)
    VALUES ($1, 'fixture-hash', 'Customer', 'Basic') RETURNING id
  `, [owner]);
  await pool.query('INSERT INTO wallets (owner_id) VALUES ($1)', [customer.id]);
  const paymentFixture = await createPaymentFixture(pool, fixture, owner);
  const walletId = paymentFixture.payment.payer_wallet_id;
  const reference = `${fixture}-funding`;
  const { rows: [deposit] } = await pool.query(`
    INSERT INTO wallet_topups (wallet_id, reference, amount, method, status)
    VALUES ($1, $2, 102.50, 'SimulatedCard', 'Confirmed') RETURNING id
  `, [walletId, reference]);
  await pool.query(`
    INSERT INTO ledger_entries (wallet_id, wallet_topup_id, operation_key, movement_type, amount,
      available_delta, held_delta, transaction_reference)
    VALUES ($1, $2, $3, 'WalletTopUp', 102.50, 102.50, 0, $3)
  `, [walletId, deposit.id, reference]);
  return paymentFixture;
}

integration('H1 database foundation', () => {
  let pool;
  let initialNames;

  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5_000, max: 2 });
    const { rows: [existing] } = await pool.query(`
      SELECT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public') AS has_tables
    `);
    if (existing.has_tables) {
      throw new Error('Use an empty disposable database for PAYLINK_H1_TEST_DATABASE_URL');
    }

    await runner({
      databaseUrl,
      dir: fileURLToPath(new URL('../../../migrations/', import.meta.url)),
      direction: 'up',
      count: 1,
      migrationsTable: 'pgmigrations',
      log: () => {},
    });
    initialNames = await tableNames(pool);
    await runMigrations(pool);
    await seedDevelopmentData(pool, 'fixture-password-hash');
  }, 20_000);

  afterAll(async () => {
    await pool?.end();
  });

  test('uses the stored fee rule and applies promotions until their exclusive end', async () => {
    const { rows: [service] } = await pool.query(`
      SELECT category_id AS "categoryId", biller_id AS "billerId" FROM biller_services WHERE name = 'Electricity'
    `);
    const fees = new FeesService(pool);
    const input = { ...service, amount: new Money('350.00') };
    const start = '2031-01-01T00:00:00Z';
    const end = '2031-01-02T00:00:00Z';
    const { rows: [promotion] } = await pool.query(`
      INSERT INTO promotions (biller_id,start_at,end_at,active) VALUES ($1,$2,$3,true) RETURNING id
    `, [service.billerId, start, end]);
    try {
      const quotes = await Promise.all(['2030-12-31T23:59:59Z', start, '2031-01-01T23:59:59Z', end]
        .map((at) => fees.quote({ ...input, at: new Date(at) })));
      expect(quotes.map(({ serviceFee, promotionId }) => [serviceFee.toString(), promotionId]))
        .toEqual([['2.50', null], ['0.00', promotion.id], ['0.00', promotion.id], ['2.50', null]]);
      expect(new Set(quotes.map(({ feeRuleId }) => feeRuleId)).size).toBe(1);
    } finally {
      await pool.query('DELETE FROM promotions WHERE id = $1', [promotion.id]);
    }
  });

  test('the sixth qualifying attempt records a temporary block even when the daily limit refuses it first', async () => {
    const { rows: [created] } = await pool.query(`
      INSERT INTO users (identifier, password_hash, role, verification_level)
      VALUES ('velocity@example.test','fixture-hash','Customer','Basic') RETURNING id
    `);
    const transactions = new TransactionRunner(pool);
    const accounts = new AccountsService(pool, transactions, new AuditService(pool), null);
    const fraud = new FraudService(accounts);
    const now = new Date();
    const input = { now, amount: new Money('10'), paidToday: new Money('0') };
    const results = await transactions.run(async (tx) => {
      const account = await accounts.getAccount(tx, created.id, { lock: true });
      return [
        await fraud.evaluate(tx, { ...input, account, attemptsLast60s: 5 }),
        await fraud.evaluate(tx, { ...input, account, paidToday: new Money('5000'), attemptsLast60s: 6 }),
      ];
    });
    expect(results[0].approved).toBe(true);
    expect(results[1]).toMatchObject({ approved: false, reasonCode: 'DAILY_LIMIT' });
    const account = await accounts.getAccount(pool, created.id);
    expect(account.manualBlocked).toBe(false);
    expect(account.blockedUntil.getTime()).toBe(now.getTime() + 600_000);
    const { rowCount } = await pool.query(`
      SELECT id FROM audit_logs WHERE action = 'AccountTemporarilyBlocked' AND entity_reference = $1
    `, [created.id]);
    expect(rowCount).toBe(1);
  });

  test('migrates the 13 base tables then all 23 and preserves data on a repeat run', async () => {
    expect(initialNames).toEqual(baseTables);
    expect(await tableNames(pool)).toEqual([...baseTables, ...participantTables].sort());
    const { rows } = await pool.query(`
      SELECT numeric_precision, numeric_scale FROM information_schema.columns
      WHERE table_schema = 'public' AND data_type = 'numeric'
    `);
    expect(rows).toHaveLength(20);
    expect(rows).toEqual(Array(20).fill({ numeric_precision: 18, numeric_scale: 2 }));

    await pool.query("INSERT INTO service_categories (name, active) VALUES ('startup-sentinel', FALSE)");
    await runMigrations(pool);
    const sentinel = await pool.query("SELECT id FROM service_categories WHERE name = 'startup-sentinel'");
    expect(sentinel.rowCount).toBe(1);
    expect((await pool.query('SELECT name FROM pgmigrations')).rowCount).toBe(migrationCount);
    await pool.query("DELETE FROM service_categories WHERE name = 'startup-sentinel'");
  });

  test('commits work, rolls back both writes on error and returns the client', async () => {
    const transactions = new TransactionRunner(pool);
    const observer = await pool.connect();
    async function addCustomerAndWallet(client, identifier) {
      const { rows: [customer] } = await client.query(`
        INSERT INTO users (identifier, password_hash, role, verification_level)
        VALUES ($1, 'fixture-hash', 'Customer', 'Basic') RETURNING id
      `, [identifier]);
      await client.query('INSERT INTO wallets (owner_id) VALUES ($1)', [customer.id]);
      return customer.id;
    }

    try {
      const committed = await transactions.run((client) => addCustomerAndWallet(client, 'committed@example.test'));
      const failure = new Error('intentional transaction failure');
      await expect(transactions.run(async (client) => {
        await addCustomerAndWallet(client, 'rollback@example.test');
        throw failure;
      })).rejects.toBe(failure);

      const { rows } = await observer.query(`
        SELECT users.id, identifier, wallets.owner_id FROM users JOIN wallets ON users.id = wallets.owner_id
        WHERE identifier IN ('committed@example.test', 'rollback@example.test')
      `);
      expect(rows).toEqual([{ id: committed, identifier: 'committed@example.test', owner_id: committed }]);
      expect((await observer.query("SELECT id FROM users WHERE identifier = 'rollback@example.test'")).rowCount).toBe(0);
      await expect(transactions.run((client) => client.query('SELECT 1'))).resolves.toMatchObject({ rowCount: 1 });
      await observer.query('DELETE FROM wallets WHERE owner_id = $1', [committed]);
      await observer.query('DELETE FROM users WHERE id = $1', [committed]);
    } finally {
      observer.release();
    }
    expect(pool.idleCount).toBe(pool.totalCount);
  });

  test('seeds the required catalog, roles and rules twice while preserving admin edits', async () => {
    const initial = await seedSnapshot(pool);
    expect(initial.billers.map(({ code }) => code)).toEqual(['AQUACO', 'ELECTROCO', 'TOPUPNET']);
    expect(initial.services.map(({ required_input_fields }) => required_input_fields)).toEqual([
      ['meterNumber'], ['phoneNumber'], ['accountNumber'],
    ]);
    expect(initial.categories).toHaveLength(4);
    expect(initial.roles).toEqual(['Administrator', 'Agent', 'Customer', 'Support']);
    expect(initial.wallet_owners).toEqual(['demo-agent@example.test', 'demo-customer@example.test']);
    expect(initial.promotions).toEqual([expect.objectContaining({ active: false })]);
    expect(initial.limits).toEqual([
      expect.objectContaining({
        verification_level: 'Basic', daily_limit: '5000.00', minimum_amount: '5.00', maximum_amount: '10000.00',
      }),
      expect.objectContaining({
        verification_level: 'Verified', daily_limit: '30000.00', minimum_amount: '5.00', maximum_amount: '10000.00',
      }),
    ]);
    expect(initial.fees.map(({ configured_values }) => configured_values)).toEqual(expect.arrayContaining([
      { fee: '2.50' }, { rate: '0.015', minimumFee: '1.00' },
      { threshold: '200.00', atOrBelowFee: '2.00', aboveFee: '4.00' },
    ]));
    expect(initial.fees.filter(({ configured_values }) => configured_values.fee === '2.50')).toHaveLength(2);

    await pool.query("UPDATE biller_services SET active = FALSE WHERE name = 'Water'");
    await pool.query("UPDATE limit_rules SET daily_limit = 5100 WHERE verification_level = 'Basic'");
    const edited = await seedSnapshot(pool);
    await seedDevelopmentData(pool, 'replacement-fixture-hash');
    expect(await seedSnapshot(pool)).toEqual(edited);
    const { rows: [customer] } = await pool.query(
      'SELECT password_hash FROM users WHERE identifier = $1', ['demo-customer@example.test'],
    );
    expect(customer.password_hash).toBe('fixture-password-hash');
  });

  test('enforces replay uniqueness and supports an outbox event without a payment', async () => {
    const { payment, insertPayment } = await createPaymentFixture(pool);
    expect(payment.total_amount).toBe('102.50');
    await expect(insertPayment('conflicting-reference')).rejects.toMatchObject({ code: '23505' });

    const notification = () => pool.query(`
      INSERT INTO notifications (payment_id, recipient_id, event_type, channel, destination_ref,
        template_key, message_content, status, retry_count)
      VALUES ($1, $2, 'PaymentCompleted', 'SMS', 'demo', 'payment', 'fixture', 'Pending', 0)
    `, [payment.id, payment.customer_id]);
    await notification();
    await expect(notification()).rejects.toMatchObject({ code: '23505' });

    const event = (paymentId, key) => pool.query(`
      INSERT INTO outbox_events (payment_id, event_key, event_type, payload, status, attempt_count, available_at)
      VALUES ($1, $2, 'ReconciliationRequested', '{}', 'Pending', 0, CURRENT_TIMESTAMP) RETURNING payment_id
    `, [paymentId, key]);
    expect((await event(null, 'report-fixture')).rows).toEqual([{ payment_id: null }]);
    await expect(event(null, 'report-fixture')).rejects.toMatchObject({ code: '23505' });
    await expect(event('00000000-0000-4000-8000-000000000099', 'invalid-reference'))
      .rejects.toMatchObject({ code: '23503' });

    await pool.query(`
      INSERT INTO ledger_entries (wallet_id, payment_id, operation_key, movement_type,
        amount, available_delta, held_delta, transaction_reference)
      VALUES ($1, $2, 'fixture-capture', 'HoldCapture', 102.50, 0, -102.50, 'payment-fixture')
    `, [payment.payer_wallet_id, payment.id]);
    await expect(pool.query(`
      INSERT INTO ledger_entries (wallet_id, payment_id, operation_key, movement_type,
        amount, available_delta, held_delta, transaction_reference)
      VALUES ($1, $2, 'fixture-release', 'HoldRelease', 102.50, 102.50, -102.50, 'payment-fixture')
    `, [payment.payer_wallet_id, payment.id])).rejects.toMatchObject({ code: '23505' });
    await expect(pool.query("DELETE FROM ledger_entries WHERE operation_key = 'fixture-capture'"))
      .rejects.toMatchObject({ code: '55000' });
  });

  test('serializes competing holds and releases a failed payment exactly once', async () => {
    const { payment, insertPayment } = await createFundedPaymentFixture(pool, 'wallet-race');

    const competing = await Promise.all(Array.from({ length: 9 }, async (_, index) => {
      const reference = `wallet-race-${index}`;
      const { rows: [candidate] } = await insertPayment(reference, reference);
      return candidate;
    }));
    const movements = [payment, ...competing].map((candidate) => ({
      paymentId: candidate.id, walletId: candidate.payer_wallet_id,
      amount: new Money(candidate.total_amount), reason: 'Reserve electricity bill',
    }));
    const transactions = new TransactionRunner(pool);
    const wallets = new WalletService(pool, new AuditService(pool));
    const outcomes = await Promise.allSettled(movements.map((movement) => transactions.run((tx) => wallets.hold(tx, movement))));
    expect(outcomes.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.filter(({ status }) => status === 'rejected').map(({ reason }) => reason.code))
      .toEqual(Array(9).fill('INSUFFICIENT_FUNDS'));
    expect(await wallets.overview(payment.customer_id)).toMatchObject({ available: '0.00', held: '102.50' });

    const winner = movements[outcomes.findIndex(({ status }) => status === 'fulfilled')];
    await pool.query("UPDATE payments SET status = 'Unknown' WHERE id = $1", [winner.paymentId]);
    await expect(transactions.run((tx) => wallets.release(tx, winner))).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
    await pool.query("UPDATE payments SET status = 'Failed' WHERE id = $1", [winner.paymentId]);
    const [release, capture] = await Promise.allSettled([
      transactions.run((tx) => wallets.release(tx, winner)),
      transactions.run((tx) => wallets.capture(tx, winner)),
    ]);
    expect(release.status).toBe('fulfilled');
    expect(capture).toMatchObject({ status: 'rejected', reason: { code: 'HOLD_NOT_ACTIVE' } });
    await expect(transactions.run((tx) => wallets.release(tx, winner))).resolves.toEqual(release.value);
    expect(await wallets.overview(payment.customer_id)).toMatchObject({ available: '102.50', held: '0.00' });
    const { rowCount } = await pool.query(`
      SELECT id FROM audit_logs WHERE entity_type = 'LedgerEntry' AND details->>'walletId' = $1
    `, [payment.payer_wallet_id]);
    expect(rowCount).toBe(2);
  });

  test('credits a top-up while a payment has locked the same customer', async () => {
    const { payment } = await createFundedPaymentFixture(pool, 'payment-during-top-up');
    const transactions = new TransactionRunner(pool);
    const wallets = new WalletService(pool, new AuditService(pool));
    const deposits = new DepositService({
      run: (work) => transactions.run(async (tx) => {
        // Fail promptly if the payment lock blocks the top-up's audit foreign key.
        await tx.query("SET LOCAL lock_timeout = '1s'");
        return work(tx);
      }),
    }, wallets);

    await transactions.run(async (tx) => {
      const customer = await findAccount(tx, payment.customer_id, true);
      const deposit = await deposits.deposit(customer, {
        ownerId: customer.id, amount: '25.00', method: 'SimulatedCard', status: 'Confirmed',
      });
      expect(deposit.status).toBe('Confirmed');
      await wallets.hold(tx, {
        paymentId: payment.id, walletId: customer.walletId, amount: new Money('102.50'), reason: 'Concurrent top-up',
      });
    });

    expect(await wallets.overview(payment.customer_id)).toMatchObject({ available: '25.00', held: '102.50' });
  });

  test('captures a completed hold and credits the named agent once', async () => {
    const { payment } = await createFundedPaymentFixture(pool, 'commission-payment');
    const { rows: [agent] } = await pool.query(`
      SELECT users.id, wallets.id AS "walletId" FROM users JOIN wallets ON wallets.owner_id = users.id
      WHERE users.identifier = 'demo-agent@example.test'
    `);
    const transactions = new TransactionRunner(pool);
    const wallets = new WalletService(pool, new AuditService(pool));
    const hold = { paymentId: payment.id, walletId: payment.payer_wallet_id, amount: new Money('102.50'), reason: 'Confirmed bill' };
    const commission = { ...hold, walletId: agent.walletId, amount: new Money('1.00'), reason: 'Agent commission' };
    await transactions.run((tx) => wallets.hold(tx, hold));
    await expect(transactions.run((tx) => wallets.creditCommission(tx, commission)))
      .rejects.toMatchObject({ code: 'COMMISSION_MISMATCH' });
    const capture = await transactions.run(async (tx) => {
      await tx.query(`
        UPDATE payments SET status = 'Completed', completed_at = now(), agent_id = $2,
          commission_amount = 1.00, commission_policy_version = 'test'
        WHERE id = $1
      `, [payment.id, agent.id]);
      return wallets.capture(tx, hold);
    });
    await expect(transactions.run((tx) => wallets.capture(tx, hold))).resolves.toEqual(capture);
    expect(await wallets.overview(payment.customer_id)).toMatchObject({ available: '0.00', held: '0.00' });
    const credit = () => transactions.run((tx) => wallets.creditCommission(tx, commission));
    const [credited, replay] = await Promise.all([credit(), credit()]);
    expect(replay).toEqual(credited);
    await expect(credit()).resolves.toEqual(credited);
    expect(await wallets.overview(agent.id)).toMatchObject({ available: '1.00', held: '0.00' });
  });
});
