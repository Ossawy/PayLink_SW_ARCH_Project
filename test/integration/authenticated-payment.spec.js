import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('authenticated payments with runtime providers', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink({ useRuntimeProviders: true, timeoutMs: 1000 });
  }, 30_000);

  afterAll(() => paylink?.stop());

  async function login(name) {
    const credentials = { identifier: `${name}@example.test`, password: 'disposable fixture phrase' };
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
});
