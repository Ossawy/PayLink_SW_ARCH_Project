import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { runner } from 'node-pg-migrate';
import pg from 'pg';
import { seedDevelopmentData } from '../../../scripts/seed.js';
import { runMigrations } from './migrate.js';
import { TransactionRunner } from './transaction-runner.js';

const databaseUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;
const integration = databaseUrl ? describe : describe.skip;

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
      (SELECT jsonb_agg(role ORDER BY role) FROM users) AS roles,
      (SELECT jsonb_agg(identifier ORDER BY identifier) FROM users JOIN wallets ON wallets.owner_id = users.id) AS wallet_owners
  `);
  return snapshot;
}

async function createPaymentFixture(pool) {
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
  `, ['demo-customer@example.test', 'Electricity']);

  const insertPayment = (reference) => pool.query(`
    INSERT INTO payments
      (reference, customer_id, initiated_by_id, payer_wallet_id, inquiry_id, service_id,
       fee_rule_id, fee_rule_version, bill_amount, service_fee, total_amount, commission_amount,
       status, idempotency_key, request_fingerprint)
    SELECT $1, inquiry.customer_id, inquiry.customer_id, wallets.id, inquiry.id, inquiry.service_id,
      inquiry.fee_rule_id, inquiry.fee_rule_version, inquiry.bill_amount, inquiry.quoted_fee,
      inquiry.total_amount, 0, 'Initiated', 'duplicate-key', 'fixture'
    FROM bill_inquiries AS inquiry JOIN wallets ON wallets.owner_id = inquiry.customer_id
    WHERE inquiry.id = $2
    RETURNING id, customer_id, payer_wallet_id, total_amount
  `, [reference, inquiry.id]);

  const { rows: [payment] } = await insertPayment('payment-fixture');
  return { payment, insertPayment };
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
    expect((await pool.query('SELECT name FROM pgmigrations')).rowCount).toBe(4);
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
});
