import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { hashPassword } from '../../src/shared/auth/password.js';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../src/shared/contracts/data-shapes.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('authenticated payments with runtime providers', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink({ timeoutMs: 1000 });
  }, 30_000);

  afterAll(() => paylink?.stop());

  async function login(name) {
    const credentials = { identifier: `${name}@example.test`, password: randomBytes(24).toString('hex') };
    await paylink.api.post('/auth/register').send(credentials).expect(201);
    const { body } = await paylink.api.post('/auth/login').send(credentials).expect(200);
    return body.accessToken;
  }

  test('an authenticated payment and top-up can share a wallet, and only the customer can read the payment', async () => {
    const token = await login('payment-owner');
    const inquiryInput = { serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } };
    await paylink.api.post('/inquiries').send(inquiryInput).expect(401);
    await paylink.api.post('/wallet/top-ups').auth(token, { type: 'bearer' }).send({ amount: '500.00' }).expect(201);
    const { body: inquiry } = await paylink.api.post('/inquiries').auth(token, { type: 'bearer' }).send(inquiryInput).expect(201);
    expect(inquiry.totalAmount).toBe('352.50');

    const [{ body: payment }, { body: deposit }] = await Promise.all([
      paylink.api.post('/payments').auth(token, { type: 'bearer' })
        .set('Idempotency-Key', 'runtime-payment').send({ inquiryId: inquiry.inquiryId }).expect(201),
      paylink.api.post('/wallet/top-ups').auth(token, { type: 'bearer' })
        .set('Idempotency-Key', 'concurrent-top-up').send({ amount: '25.00' }).expect(201),
    ]);
    expect(payment.status).toBe('Completed');
    expect(deposit.status).toBe('Confirmed');

    const path = `/payments/${payment.reference}`;
    const { body: status } = await paylink.api.get(path).auth(token, { type: 'bearer' }).expect(200);
    expect(status).toEqual(payment);
    const otherToken = await login('unrelated-customer');
    await paylink.api.get(path).auth(otherToken, { type: 'bearer' }).expect(404);
    const { body: wallet } = await paylink.api.get('/wallet').auth(token, { type: 'bearer' }).expect(200);
    expect(wallet).toMatchObject({ available: '172.50', held: '0.00' });
    const { rows: movements } = await paylink.pool.query(`
      SELECT l.movement_type AS type, count(a.id)::int AS audits
      FROM ledger_entries l LEFT JOIN audit_logs a ON a.entity_type = 'LedgerEntry' AND a.entity_reference = l.id::text
      WHERE l.wallet_id = $1 GROUP BY l.id ORDER BY l.movement_type
    `, [wallet.walletId]);
    expect(movements).toEqual(['FundHold', 'HoldCapture', 'WalletTopUp', 'WalletTopUp'].map((type) => ({ type, audits: 1 })));
  });

  test('rejects an authenticated payment from an inquiry saved before a biller was disabled', async () => {
    const token = await login('disabled-biller-customer');
    await paylink.api.post('/wallet/top-ups').auth(token, { type: 'bearer' }).send({ amount: '500.00' }).expect(201);
    const { body: inquiry } = await paylink.api.post('/inquiries').auth(token, { type: 'bearer' })
      .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } }).expect(201);

    const setActive = (active) => paylink.pool.query(`
      UPDATE billers SET active = $2 WHERE id = (SELECT biller_id FROM biller_services WHERE id = $1)
    `, [paylink.serviceId, active]);
    await setActive(false);
    try {
      const { body: error } = await paylink.api.post('/payments').auth(token, { type: 'bearer' })
        .set('Idempotency-Key', 'disabled-biller-payment').send({ inquiryId: inquiry.inquiryId }).expect(404);
      expect(error.code).toBe('SERVICE_NOT_AVAILABLE');
      const { body: wallet } = await paylink.api.get('/wallet').auth(token, { type: 'bearer' }).expect(200);
      expect(wallet).toMatchObject({ available: '500.00', held: '0.00' });
    } finally {
      await setActive(true);
    }
  });

  test('a bill outside the limits of the service gives no quote, no payment and no hold', async () => {
    const token = await login('service-limit-customer');
    const auth = { type: 'bearer' };
    await paylink.api.post('/wallet/top-ups').auth(token, auth).send({ amount: '500.00' }).expect(201);
    const { body: { id: customerId } } = await paylink.api.get('/accounts/me').auth(token, auth).expect(200);
    const setMaximum = (amount) => paylink.pool.query('UPDATE biller_services SET max_amount = $2 WHERE id = $1', [paylink.serviceId, amount]);
    const inquire = () => paylink.api.post('/inquiries').auth(token, auth)
      .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } });

    try {
      await setMaximum('349.99'); // the account limits still allow this bill of 350.00
      expect((await inquire().expect(400)).body.code).toBe('AMOUNT_OUT_OF_RANGE');
      const { rows: [saved] } = await paylink.pool.query(`
        SELECT (SELECT count(*)::int FROM bill_inquiries WHERE customer_id = $1) AS inquiries,
          (SELECT count(*)::int FROM payments WHERE customer_id = $1) AS payments
      `, [customerId]);
      expect(saved).toEqual({ inquiries: 0, payments: 0 });
      const { body: wallet } = await paylink.api.get('/wallet').auth(token, auth).expect(200);
      expect(wallet).toMatchObject({ available: '500.00', held: '0.00' });

      await setMaximum('350.00');
      await inquire().expect(201);
    } finally {
      await setMaximum(null);
    }
  });

  test('uses the original fee shown on an inquiry when a promotion starts before payment', async () => {
    const token = await login('quoted-fee-customer');
    const auth = { type: 'bearer' };
    const inquiryInput = { serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } };
    await paylink.api.post('/wallet/top-ups').auth(token, auth).send({ amount: '500.00' }).expect(201);
    const { body: original } = await paylink.api.post('/inquiries').auth(token, auth).send(inquiryInput).expect(201);
    expect(original.serviceFee).toBe('2.50');
    const { rows: [promotion] } = await paylink.pool.query(`
      INSERT INTO promotions (biller_id, start_at, end_at, active)
      SELECT biller_id, now() - interval '1 second', now() + interval '1 hour', true
      FROM biller_services WHERE id = $1 RETURNING id
    `, [paylink.serviceId]);
    try {
      const { body: updated } = await paylink.api.post('/inquiries').auth(token, auth).send(inquiryInput).expect(201);
      expect(updated.serviceFee).toBe('0.00');
      const { body: payment } = await paylink.api.post('/payments').auth(token, auth)
        .set('Idempotency-Key', 'original-fee').send({ inquiryId: original.inquiryId }).expect(201);
      expect(payment).toMatchObject({ status: 'Completed', serviceFee: '2.50', totalAmount: '352.50' });
      const { body: wallet } = await paylink.api.get('/wallet').auth(token, auth).expect(200);
      expect(wallet).toMatchObject({ available: '147.50', held: '0.00' });
    } finally {
      await paylink.pool.query('UPDATE promotions SET active = false WHERE id = $1', [promotion.id]);
    }
  });

  test('an agent payment earns one audited commission even when the request and biller outcome repeat', async () => {
    const auth = { type: 'bearer' };
    const customer = await login('agent-payment-customer');
    await paylink.api.post('/wallet/top-ups').auth(customer, auth).send({ amount: '500.00' }).expect(201);
    const { body: owner } = await paylink.api.get('/accounts/me').auth(customer, auth).expect(200);
    const identifier = 'demo-agent@example.test';
    const password = randomBytes(24).toString('hex');
    const { rows: [agent] } = await paylink.pool.query(
      'UPDATE users SET password_hash = $2 WHERE identifier = $1 RETURNING id', [identifier, await hashPassword(password)],
    );
    const { body: { accessToken } } = await paylink.api.post('/auth/login').send({ identifier, password }).expect(200);
    const { body: inquiry } = await paylink.api.post('/inquiries').auth(accessToken, auth)
      .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } }).expect(201);
    const submit = () => paylink.api.post('/agent/payments').auth(accessToken, auth).set('Idempotency-Key', 'agent-commission')
      .send({ customerId: owner.id, inquiryId: inquiry.inquiryId }).expect(201);
    const { body: payment } = await submit();
    expect(payment).toMatchObject({ status: 'Completed', customerId: owner.id, agentId: agent.id });
    expect((await submit()).body).toEqual(payment);
    await expect(paylink.applyOutcome({
      paymentReference: payment.reference,
      outcome: { type: OUTCOME_TYPE.CONFIRMED },
      source: OUTCOME_SOURCE.STATUS_QUERY,
    })).resolves.toMatchObject({ applied: false, ignoredReason: 'PAYMENT_ALREADY_FINAL' });

    const { rows } = await paylink.pool.query(`
      SELECT f.gross_fee_income AS "fee", f.commission_expense AS "expense",
        l.available_delta AS "credit", w.owner_id AS "owner", a.id IS NOT NULL AS audited
      FROM payments p
      JOIN ledger_entries l ON l.payment_id = p.id AND l.movement_type = 'CommissionCredit'
      LEFT JOIN payment_financial_records f ON f.payment_id = p.id AND f.commission_ledger_entry_id = l.id
      JOIN wallets w ON w.id = l.wallet_id
      LEFT JOIN audit_logs a ON a.entity_type = 'LedgerEntry' AND a.entity_reference = l.id::text
      WHERE p.reference = $1
    `, [payment.reference]);
    expect(rows).toEqual([{ fee: '2.50', expense: '1.00', credit: '1.00', owner: agent.id, audited: true }]);
  });

  test('the sixth distinct request blocks payments for ten minutes and replay leaves the count unchanged', async () => {
    const token = await login('velocity-customer');
    const auth = { type: 'bearer' };
    await paylink.api.post('/wallet/top-ups').auth(token, auth).send({ amount: '3000.00' }).expect(201);
    const submit = (inquiryId, key) => paylink.api.post('/payments').auth(token, auth)
      .set('Idempotency-Key', key).send({ inquiryId }).expect(201);
    async function attempt(index) {
      const { body: inquiry } = await paylink.api.post('/inquiries').auth(token, auth)
        .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } }).expect(201);
      const { body } = await submit(inquiry.inquiryId, `velocity-${index}`);
      return { body, inquiryId: inquiry.inquiryId };
    }
    for (let index = 1; index <= 5; index += 1) {
      const { body, inquiryId } = await attempt(index);
      expect(body.status).toBe('Completed');
      if (index === 5) expect((await submit(inquiryId, 'velocity-5')).body).toEqual(body);
    }
    const start = Date.now();
    const { body: refused } = await attempt(6);
    expect(refused).toMatchObject({ status: 'Rejected', reason: 'Too many payment attempts. Try again later.' });
    const { rows: [account] } = await paylink.pool.query(`
      SELECT u.blocked_until, (SELECT count(*)::int FROM payments WHERE customer_id = u.id) AS payments
      FROM users u WHERE u.id = $1
    `, [refused.customerId]);
    expect(account.payments).toBe(6);
    expect(account.blocked_until.getTime()).toBeGreaterThanOrEqual(start + 600_000);
    expect(account.blocked_until.getTime()).toBeLessThanOrEqual(Date.now() + 600_000);
    expect((await attempt(7)).body).toMatchObject({ status: 'Rejected', reason: 'The account is blocked for payments.' });

    // Move persisted times past both the ten-minute block and the rolling attempt window.
    await paylink.pool.query("UPDATE users SET blocked_until = now() - interval '1 second' WHERE id = $1", [refused.customerId]);
    await paylink.pool.query("UPDATE payments SET created_at = created_at - interval '10 minutes' WHERE customer_id = $1", [refused.customerId]);
    expect((await attempt(8)).body.status).toBe('Completed');
    const { body: wallet } = await paylink.api.get('/wallet').auth(token, auth).expect(200);
    expect(wallet).toMatchObject({ available: '885.00', held: '0.00' });
  });
});
