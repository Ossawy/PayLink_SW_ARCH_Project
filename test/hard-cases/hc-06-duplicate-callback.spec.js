import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { signTopUpNetCallback } from '../../mocks/topupnet/server.js';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

const CALLBACK_DELAY_MS = 200;

// Hard case 6: TopUpNet sends the same success callback twice.
(serverUrl ? describe : describe.skip)('HC-06: a repeated success callback completes the payment once', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink({ biller: 'topupnet', callbackDelayMs: CALLBACK_DELAY_MS });
  }, 30_000);
  afterAll(() => paylink?.stop());

  async function startWaitingPayment() {
    await paylink.controlBiller({
      mode: 'silent', delayMs: 0, callbackDelayMs: CALLBACK_DELAY_MS,
    });
    paylink.wallet.available = new Money('1000.00');
    paylink.wallet.held = new Money('0');
    const inquiry = await paylink.inquire({ phoneNumber: '01012345678' }, '50.00');
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('SentToBiller');
    return body.reference;
  }

  function signedCallback(reference, eventId = `event-${reference}`) {
    const raw = JSON.stringify({
      eventId,
      paymentReference: reference,
      status: 'SUCCESS',
      providerReference: `TN-${reference}`,
      occurredAt: new Date().toISOString(),
    });
    return { raw, signature: signTopUpNetCallback(paylink.callbackSecret, raw) };
  }

  function postCallback({ raw, signature }) {
    return fetch(`${paylink.url}/callbacks/topupnet`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-topupnet-signature': signature },
      body: raw,
    });
  }

  async function expectOneCharge(reference) {
    const { rows: [payment] } = await paylink.pool.query(
      'SELECT status FROM payments WHERE reference = $1', [reference],
    );
    expect(payment.status).toBe('Completed');
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()])
      .toEqual(['947.50', '0.00']);
    const { rows: [history] } = await paylink.pool.query(`
      SELECT COUNT(*)::int AS count FROM payment_state_history
      JOIN payments ON payments.id = payment_id
      WHERE payments.reference = $1 AND new_state = 'Completed'`, [reference]);
    expect(history.count).toBe(1);
    const { rows: receipts } = await paylink.pool.query(`
      SELECT is_canonical, processing_result FROM biller_callbacks
      WHERE external_reference = $1 ORDER BY received_at, is_canonical DESC`, [reference]);
    expect(receipts).toEqual([
      { is_canonical: true, processing_result: 'Processed' },
      { is_canonical: false, processing_result: 'Duplicate' },
    ]);
  }

  test('one after the other: the first completes, the second is ignored and logged', async () => {
    const reference = await startWaitingPayment();
    const callback = signedCallback(reference);

    const first = await postCallback(callback);
    expect([first.status, await first.json()])
      .toEqual([200, expect.objectContaining({ processed: true, status: 'Completed' })]);
    const second = await postCallback(callback);
    expect([second.status, await second.json()])
      .toEqual([200, expect.objectContaining({ processed: false, status: 'Duplicate' })]);

    await expectOneCharge(reference);
  });

  test('at the same moment: both callbacks arrive together and the payment still completes once', async () => {
    const reference = await startWaitingPayment();
    const callback = signedCallback(reference);

    const responses = await Promise.all([postCallback(callback), postCallback(callback)]);
    const results = await Promise.all(responses.map(async (response) => ({
      status: response.status, body: await response.json(),
    })));

    expect(results.map((result) => result.status)).toEqual([200, 200]);
    expect(results.filter((result) => result.body.processed)).toHaveLength(1);
    expect(results.filter((result) => result.body.status === 'Duplicate')).toHaveLength(1);
    await expectOneCharge(reference);
  });
});
