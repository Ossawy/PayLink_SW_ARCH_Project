import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import pg from 'pg';
import { seedDevelopmentData } from '../../../scripts/seed.js';
import {
  FakeAccountsPort, FakeBillerGateway, FakeCatalogPort, FakeEventPublisher, FakeFeesPort, FakeFraudPort, FakeWalletPort,
} from '../../shared/contracts/fakes.js';
import { runMigrations } from '../../shared/database/migrate.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { Money } from '../../shared/money/money.js';
import { BillerGatewayFactory } from '../biller-integration/index.js';
import { InquiryRepository } from './adapters/inquiry.repository.js';
import { PaymentRepository } from './adapters/payment.repository.js';
import { changePaymentStatus } from './application/change-payment-status.js';
import { CreatePaymentService } from './application/create-payment.service.js';
import { PaymentDispatcher } from './application/payment-dispatcher.js';
import { PaymentJobs } from './application/payment-jobs.js';
import { PaymentOutcomeService } from './application/payment-outcome.service.js';
import { PaymentQueryService } from './application/payment-query.service.js';

// Uses the PostgreSQL server from CI, but creates its own database there.
const serverUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;
const integration = serverUrl ? describe : describe.skip;
const DATABASE = 'paylink_payments_test';

async function onServer(sql) {
  const client = new pg.Client({ connectionString: serverUrl });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

integration('payments in PostgreSQL', () => {
  const payments = new PaymentRepository();
  let pool;
  let transactions;
  let inquiry;
  let count = 0;
  let reference;

  const change = (action, details) => transactions.run((tx) => (
    changePaymentStatus(payments, tx, reference, action, { reason: action, ...details })
  ));
  const history = async () => {
    const { id } = await payments.findByReference(pool, reference);
    return payments.history(pool, id);
  };

  beforeAll(async () => {
    await onServer(`DROP DATABASE IF EXISTS ${DATABASE}`);
    await onServer(`CREATE DATABASE ${DATABASE}`);
    const url = new URL(serverUrl);
    url.pathname = DATABASE;
    pool = new pg.Pool({ connectionString: url.href });
    transactions = new TransactionRunner(pool);
    await runMigrations(pool);
    await seedDevelopmentData(pool, 'fixture-password-hash');
    const { rows: [saved] } = await pool.query(`
      SELECT users.id AS customer_id, wallets.id AS wallet_id, services.id AS service_id, services.biller_id,
        fee_rules.id AS fee_rule_id, fee_rules.version AS fee_rule_version
      FROM users JOIN wallets ON wallets.owner_id = users.id,
        biller_services AS services JOIN fee_rules USING (category_id)
      WHERE users.identifier = 'demo-customer@example.test' AND services.name = 'Electricity'
    `);
    saved.id = await transactions.run((tx) => new InquiryRepository().save(tx, {
      customerId: saved.customer_id, serviceId: saved.service_id, accountReference: 'meter-1',
      accountInputs: { meterNumber: 'meter-1' }, feeRuleId: saved.fee_rule_id, feeRuleVersion: saved.fee_rule_version,
      promotionId: null, customerName: 'Mona Ahmed',
      billAmount: new Money('350.00'), serviceFee: new Money('2.50'), totalAmount: new Money('352.50'),
    }));
    inquiry = saved;
  }, 30_000);

  afterAll(async () => {
    await pool?.end();
    await onServer(`DROP DATABASE IF EXISTS ${DATABASE}`);
  });

  beforeEach(async () => {
    count += 1;
    reference = `PL-TEST-${count}`;
    await transactions.run((tx) => payments.create(tx, {
      reference, customerId: inquiry.customer_id, initiatedById: inquiry.customer_id, payerWalletId: inquiry.wallet_id, inquiryId: inquiry.id,
      idempotencyKey: reference, requestFingerprint: 'test',
    }));
  });

  test('saves one history row for each change, in order', async () => {
    await change('holdFunds');
    await change('sendToBiller');
    await change('fail', {
      reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.', providerErrorCode: 'E-17',
    });
    await change('refund');

    const rows = await history();
    expect(rows.map((row) => [row.previousState, row.newState])).toEqual([
      [null, 'Initiated'], ['Initiated', 'FundsHeld'], ['FundsHeld', 'SentToBiller'],
      ['SentToBiller', 'Failed'], ['Failed', 'Refunded'],
    ]);
    expect(rows[3]).toMatchObject({
      reason: 'fail', reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.',
      providerErrorCode: 'E-17', createdAt: expect.any(Date),
    });
    const { rows: [saved] } = await pool.query(
      'SELECT status, failure_reason_code, failure_message FROM payments WHERE reference = $1', [reference],
    );
    expect(saved).toEqual({
      status: 'Refunded', failure_reason_code: 'BILL_ALREADY_PAID', failure_message: 'This bill is already paid.',
    });
  });

  test('saves the quote exactly as the customer saw it', async () => {
    const { rows: [quote] } = await pool.query('SELECT * FROM bill_inquiries WHERE id = $1', [inquiry.id]);

    expect(quote).toMatchObject({
      bill_amount: '350.00', quoted_fee: '2.50', total_amount: '352.50', customer_name: 'Mona Ahmed',
      account_inputs: { meterNumber: 'meter-1' }, biller_inquiry_reference: null,
    });
  });

  test('a forbidden change or an unknown reference saves nothing', async () => {
    await expect(change('complete')).rejects.toMatchObject({ code: 'INVALID_PAYMENT_TRANSITION' });
    expect(await history()).toHaveLength(1);

    reference = 'PL-MISSING';
    await expect(change('holdFunds')).rejects.toMatchObject({ code: 'PAYMENT_NOT_FOUND' });
  });

  test('a rollback removes the status and its history row together', async () => {
    await expect(transactions.run(async (tx) => {
      await changePaymentStatus(payments, tx, reference, 'holdFunds', { reason: 'hold' });
      throw new Error('wallet failed');
    })).rejects.toThrow('wallet failed');

    expect(await payments.findByReference(pool, reference)).toMatchObject({ status: 'Initiated' });
    expect(await history()).toHaveLength(1);
  });

  test('two results at the same moment: the first wins, and the second is refused', async () => {
    await change('holdFunds');
    await change('sendToBiller');

    const results = await Promise.allSettled([change('complete'), change('fail')]);

    expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(results.find(({ status }) => status === 'rejected').reason).toMatchObject({ code: 'INVALID_PAYMENT_TRANSITION' });
    expect(await history()).toHaveLength(4);
  });

  test('PaymentQueryPort finds payments by reference and by Cairo day', async () => {
    const queries = new PaymentQueryService(transactions, payments);
    await change('holdFunds');
    await change('sendToBiller');
    await change('complete', { billerReference: 'EC-1' });
    // 22:30 UTC in December is 00:30 of the next day in Cairo.
    await pool.query("UPDATE payments SET created_at = '2026-12-10T22:30:00Z' WHERE reference = $1", [reference]);

    const found = await queries.getByReference(reference);
    expect(found).toMatchObject({
      reference, customerId: inquiry.customer_id, billerId: inquiry.biller_id, status: 'Completed',
      billerReference: 'EC-1', completedAt: expect.any(Date),
    });
    expect(found.billAmount.toString()).toBe('350.00');
    expect(await queries.getByReference('PL-MISSING')).toBeNull();
    expect(await queries.findForReconciliation(inquiry.biller_id, '2026-12-11')).toEqual([found]);
    expect(await queries.findForReconciliation(inquiry.biller_id, '2026-12-10')).toEqual([]);
  });

  describe('creating a payment', () => {
    let wallet;
    let fraud;
    let pay;

    beforeEach(async () => {
      // Each test starts with no earlier payments today.
      await pool.query("UPDATE payments SET status = 'Rejected', completed_at = NULL, created_at = created_at - INTERVAL '2 days'");
      wallet = new FakeWalletPort('10000.00');
      fraud = new FakeFraudPort();
      fraud.evaluate = async (tx, input) => {
        fraud.input = input;
        return fraud.result;
      };
      const accounts = new FakeAccountsPort([{ id: inquiry.customer_id, walletId: inquiry.wallet_id }]);
      const service = new CreatePaymentService(
        accounts, fraud, wallet, new FakeFeesPort(), new InquiryRepository(), payments, transactions,
        { send: async () => {} },
      );
      pay = (idempotencyKey, inquiryId = inquiry.id, user = { id: inquiry.customer_id, role: 'Customer' }) => service.create({
        user, customerId: inquiry.customer_id, inquiryId, idempotencyKey,
      });
    });

    const countPayments = async (key) => {
      const { rows } = await pool.query('SELECT id FROM payments WHERE idempotency_key = $1', [key]);
      return rows.length;
    };
    const newInquiry = async (ownerId = inquiry.customer_id) => {
      const { rows: [{ id }] } = await pool.query(`
        INSERT INTO bill_inquiries (customer_id, service_id, fee_rule_id, fee_rule_version, account_reference,
          account_inputs, bill_amount, quoted_fee, total_amount)
        SELECT $2, service_id, fee_rule_id, fee_rule_version, account_reference,
          account_inputs, bill_amount, quoted_fee, total_amount
        FROM bill_inquiries WHERE id = $1 RETURNING id
      `, [inquiry.id, ownerId]);
      return id;
    };

    test('five identical requests at the same moment create one payment and one hold', async () => {
      const results = await Promise.all(Array.from({ length: 5 }, () => pay('same-moment')));

      expect(new Set(results.map((payment) => payment.reference)).size).toBe(1);
      expect(results.every((payment) => payment.status === 'FundsHeld')).toBe(true);
      expect(results[0]).toMatchObject({ billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50', agentId: null });
      expect(await countPayments('same-moment')).toBe(1);
      expect(wallet.held.toString()).toBe('352.50');
    });

    test.each([
      ['biller', 'UPDATE billers SET active = $1 WHERE id = $2', 'biller_id'],
      ['service', 'UPDATE biller_services SET active = $1 WHERE id = $2', 'service_id'],
    ])('refuses a new payment after its %s is disabled and still returns an earlier payment', async (scope, update, idField) => {
      const previousKey = `before-disable-${scope}`;
      const newKey = `after-disable-${scope}`;
      const original = await pay(previousKey);
      const unpaidInquiry = await newInquiry();
      const id = inquiry[idField];
      await pool.query(update, [false, id]);
      try {
        await expect(pay(newKey, unpaidInquiry)).rejects.toMatchObject({ code: 'SERVICE_NOT_AVAILABLE' });
        await expect(pay(previousKey)).resolves.toEqual(original);
        expect(await countPayments(newKey)).toBe(0);
        expect(wallet.held.toString()).toBe('352.50');
      } finally {
        await pool.query(update, [true, id]);
      }
    });

    test('the same bill with a new key is refused, unless the first payment was refused', async () => {
      fraud.result = { approved: false, reasonCode: 'DAILY_LIMIT', message: 'Daily limit reached.' };
      const rejected = await pay('bill-1');
      fraud.result = { approved: true };
      const held = await pay('bill-2');

      expect([rejected.status, held.status]).toEqual(['Rejected', 'FundsHeld']);
      await expect(pay('bill-3')).rejects.toMatchObject({ code: 'BILL_ALREADY_SUBMITTED' });
      expect(await countPayments('bill-3')).toBe(0);
    });

    test('an agent payment saves the customer, the agent and the commission', async () => {
      const { rows: [agent] } = await pool.query("SELECT id, role FROM users WHERE role = 'Agent'");
      const payment = await pay('agent', await newInquiry(agent.id), agent);

      expect(payment).toMatchObject({ customerId: inquiry.customer_id, agentId: agent.id, status: 'FundsHeld' });
      const { rows: [saved] } = await pool.query(
        'SELECT initiated_by_id, payer_wallet_id, commission_amount FROM payments WHERE reference = $1', [payment.reference],
      );
      expect(saved).toEqual({ initiated_by_id: agent.id, payer_wallet_id: inquiry.wallet_id, commission_amount: '1.00' });
    });

    test('a refusal is saved with its reason and history', async () => {
      fraud.result = { approved: false, reasonCode: 'DAILY_LIMIT', message: 'Daily limit reached.' };
      const rejected = await pay('refused');
      reference = rejected.reference;

      expect(rejected.reason).toBe('Daily limit reached.');
      expect((await history()).map((row) => [row.newState, row.reasonCode])).toEqual([['Initiated', null], ['Rejected', 'DAILY_LIMIT']]);
    });

    test('an unexpected error saves nothing, so the customer can retry with the same key', async () => {
      const { hold } = wallet;
      wallet.hold = async () => { throw new Error('wallet crashed'); };
      await expect(pay('crash')).rejects.toThrow('wallet crashed');
      expect(await countPayments('crash')).toBe(0);

      wallet.hold = hold;
      expect(await pay('crash')).toMatchObject({ status: 'FundsHeld' });
    });

    test('the fraud check gets the amount paid today in Cairo, and the recent attempts', async () => {
      await pay('first');
      expect(fraud.input.paidToday.toString()).toBe('0.00');
      expect(fraud.input.attemptsLast60s).toBe(1);

      fraud.result = { approved: false, reasonCode: 'X', message: 'x' };
      await pay('second', await newInquiry());
      expect(fraud.input.paidToday.toString()).toBe('350.00');

      // A rejected payment is an attempt, but it does not count as paid.
      await pay('third', await newInquiry());
      expect(fraud.input.paidToday.toString()).toBe('350.00');
      expect(fraud.input.attemptsLast60s).toBe(3);

      // One second before midnight in Cairo is yesterday.
      await pool.query(`UPDATE payments SET created_at =
        (date_trunc('day', now() AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'Africa/Cairo') - INTERVAL '1 second'
        WHERE idempotency_key = 'first'`);
      await pay('fourth', await newInquiry());
      expect(fraud.input.paidToday.toString()).toBe('0.00');
    });
  });

  describe('finishing a payment', () => {
    let wallet;
    let gateway;
    let events;
    let catalog;
    let billers;
    let outcomes;
    let dispatcher;

    const statuses = async () => (await history()).map((row) => row.newState);
    const apply = (type) => outcomes.applyOutcome({ paymentReference: reference, outcome: { type }, source: 'Callback' });

    beforeEach(async () => {
      wallet = new FakeWalletPort('1000.00');
      gateway = Object.assign(new FakeBillerGateway(), { code: 'ELECTROCO' });
      events = new FakeEventPublisher();
      catalog = new FakeCatalogPort();
      catalog.getBiller = async () => catalog.service.biller;
      billers = new BillerGatewayFactory([gateway]);
      outcomes = new PaymentOutcomeService(new FakeAccountsPort(), catalog, new FakeFeesPort(), wallet, events, payments, transactions);
      dispatcher = new PaymentDispatcher(catalog, billers, payments, outcomes, transactions);
      await change('holdFunds');
      const { id } = await payments.findByReference(pool, reference);
      await wallet.hold({}, { paymentId: id, amount: new Money('352.50') });
    });

    test('completes a payment, with no transaction open while the biller answers', async () => {
      const submit = gateway.submitPayment.bind(gateway);
      let openConnections;
      gateway.submitPayment = (request) => {
        openConnections = pool.totalCount - pool.idleCount;
        return submit(request);
      };
      await dispatcher.send(reference);

      expect(openConnections).toBe(0);
      expect(gateway.submitted).toEqual([expect.objectContaining({ paymentReference: reference, accountReference: 'meter-1' })]);
      expect(gateway.submitted[0].billAmount.toString()).toBe('350.00');
      expect(await statuses()).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Completed']);
      expect(await payments.details(pool, reference)).toMatchObject({ status: 'Completed', completedAt: expect.any(Date), reason: null });
    });

    test('five sends at the same moment reach the biller once', async () => {
      await Promise.all(Array.from({ length: 5 }, () => dispatcher.send(reference)));

      expect(gateway.submitted).toHaveLength(1);
    });

    test('success and refusal at the same moment: only the first one counts', async () => {
      gateway.nextOutcome = { type: 'Indeterminate' };
      await dispatcher.send(reference);
      const results = await Promise.all([apply('Confirmed'), apply('Refused')]);

      expect(results.filter(({ applied }) => applied)).toHaveLength(1);
      expect(events.events).toHaveLength(1);
    });

    test('if the refund fails, nothing is saved, and the next result finishes it', async () => {
      gateway.nextOutcome = { type: 'Indeterminate' };
      await dispatcher.send(reference);
      const { release } = wallet;
      wallet.release = async () => { throw new Error('wallet crashed'); };
      await expect(apply('Refused')).rejects.toThrow('wallet crashed');
      expect((await statuses()).at(-1)).toBe('Unknown');

      wallet.release = release;
      expect(await apply('Refused')).toMatchObject({ applied: true, status: 'Refunded' });
      expect((await statuses()).slice(-2)).toEqual(['Failed', 'Refunded']);
      expect(wallet.available.toString()).toBe('1000.00');
    });

    describe('finishing stuck payments', () => {
      const afterDeadline = () => new Date(Date.now() + 121_000);
      let jobs;

      beforeEach(async () => {
        await pool.query("UPDATE payments SET status = 'Rejected', completed_at = NULL WHERE reference <> $1", [reference]);
        jobs = new PaymentJobs(catalog, billers, payments, outcomes, dispatcher, transactions);
      });

      test('PayLink stopped before sending: the payment is sent once', async () => {
        await jobs.run();
        expect(gateway.submitted).toHaveLength(0); // still inside the deadline

        await Promise.all([jobs.run(afterDeadline()), jobs.run(afterDeadline())]);
        expect(gateway.submitted).toHaveLength(1);
        expect((await statuses()).at(-1)).toBe('Completed');
      });

      test('no result after sending: becomes Unknown, and is never sent again', async () => {
        gateway.nextOutcome = { type: 'Accepted', billerReference: 'T-7' };
        await dispatcher.send(reference);
        await jobs.run(afterDeadline());

        expect((await statuses()).at(-1)).toBe('Unknown');
        expect(await payments.findByReference(pool, reference)).toMatchObject({ billerReference: 'T-7' });
        expect(gateway.submitted).toHaveLength(1);
        expect(wallet.held.toString()).toBe('352.50');
      });
    });

    describe('asking again about unknown payments', () => {
      const MINUTE = 60_000;
      let jobs;
      let queries;
      let unknownSince;

      // The tests choose the time, so nobody waits 15 minutes.
      const runAfter = (minutes) => jobs.run(new Date(unknownSince.getTime() + minutes * MINUTE + 1000));
      const attempts = async () => {
        const { rows } = await pool.query(`
          SELECT attempt_number, ROUND(EXTRACT(EPOCH FROM scheduled_at - $2) / 60, 2)::float AS minutes, outcome_type
          FROM payment_retries JOIN payments ON payments.id = payment_id WHERE reference = $1 ORDER BY attempt_number
        `, [reference, unknownSince]);
        return rows;
      };

      beforeEach(async () => {
        // Finish the payments of the earlier tests, so the jobs find only this one.
        await pool.query("UPDATE payments SET status = 'Rejected', completed_at = NULL WHERE reference <> $1", [reference]);
        queries = [];
        gateway.queryStatus = async (request) => {
          queries.push(request);
          return { occurredAt: new Date(), ...gateway.nextOutcome };
        };
        gateway.submitPayment = async (request) => {
          gateway.submitted.push(request);
          return { type: 'Indeterminate', occurredAt: new Date() };
        };
        gateway.nextOutcome = { type: 'Indeterminate' };
        jobs = new PaymentJobs(catalog, billers, payments, outcomes, dispatcher, transactions);
        await dispatcher.send(reference);
        unknownSince = (await history()).at(-1).createdAt;
      });

      test('asks after 1, 5 and 15 minutes, then waits for reconciliation', async () => {
        expect((await attempts()).map((row) => row.minutes)).toEqual([1, 5, 15]);

        const asked = [];
        for (const minutes of [0.9, 1, 4.9, 5, 14.9, 15, 60]) {
          await runAfter(minutes);
          asked.push(queries.length);
        }
        expect(asked).toEqual([0, 1, 1, 2, 2, 3, 3]);
        expect(gateway.submitted).toHaveLength(1);
        expect(await payments.findByReference(pool, reference)).toMatchObject({ status: 'Unknown' });
        expect(wallet.held.toString()).toBe('352.50');
      });

      test('stops asking when the biller confirms', async () => {
        await runAfter(1);
        gateway.nextOutcome = { type: 'Confirmed', billerReference: 'EC-9' };
        await runAfter(5);
        await runAfter(15);

        expect(queries).toHaveLength(2);
        expect((await attempts()).map((row) => row.outcome_type)).toEqual(['Indeterminate', 'Confirmed', null]);
        expect(await payments.findByReference(pool, reference)).toMatchObject({ status: 'Completed', billerReference: 'EC-9' });
      });

      test('returns the money when the biller says it was not paid', async () => {
        gateway.nextOutcome = { type: 'Refused' };
        await runAfter(1);

        expect((await statuses()).slice(-2)).toEqual(['Failed', 'Refunded']);
        expect(wallet.available.toString()).toBe('1000.00');
      });

      test('two workers never run the same attempt', async () => {
        await Promise.all([runAfter(1), runAfter(1), runAfter(1)]);

        expect(queries).toHaveLength(1);
      });

      test('an error in one attempt does not stop the next one', async () => {
        const { queryStatus } = gateway;
        gateway.queryStatus = async () => { throw new Error('adapter crashed'); };
        await runAfter(1);
        gateway.queryStatus = queryStatus;
        gateway.nextOutcome = { type: 'Confirmed' };
        await runAfter(5);

        expect((await statuses()).at(-1)).toBe('Completed');
      });
    });
  });
});
