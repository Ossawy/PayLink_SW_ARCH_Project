import { setTimeout as wait } from 'node:timers/promises';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { signTopUpNetCallback } from '../../mocks/topupnet/server.js';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

const CALLBACK_DELAY_MS = 200;

async function waitFor(check, timeoutMs = 3000) {
  const end = Date.now() + timeoutMs;
  let last;
  while (Date.now() < end) {
    last = await check();
    if (last) return last;
    await wait(20);
  }
  throw new Error(`Timed out waiting; last value: ${JSON.stringify(last)}`);
}

function callbackPayload(reference, overrides = {}) {
  return {
    eventId: `event-${reference}`,
    paymentReference: reference,
    status: 'SUCCESS',
    providerReference: `TN-${reference}`,
    occurredAt: new Date().toISOString(),
    ...overrides,
  };
}

function sendCallback(paylink, rawBody, signature = signTopUpNetCallback(paylink.callbackSecret, rawBody)) {
  return fetch(`${paylink.url}/callbacks/topupnet`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-topupnet-signature': signature },
    body: rawBody,
  });
}

// TopUpNet accepts the top-up first and sends the real result to the callback endpoint later.
(serverUrl ? describe : describe.skip)('paying a TopUpNet top-up', () => {
  let paylink;
  let inquiry;
  const balance = () => [paylink.wallet.available.toString(), paylink.wallet.held.toString()];
  const paymentStatus = async (reference) => {
    const { rows: [row] } = await paylink.pool.query('SELECT status FROM payments WHERE reference = $1', [reference]);
    return row?.status;
  };

  beforeAll(async () => {
    paylink = await startPayLink({ biller: 'topupnet', callbackDelayMs: CALLBACK_DELAY_MS });
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.controlBiller({
      mode: 'normal', delayMs: 0, callbackDelayMs: CALLBACK_DELAY_MS,
    });
    paylink.wallet.available = new Money('1000.00');
    paylink.wallet.held = new Money('0');
    inquiry = await paylink.inquire({ phoneNumber: '01012345678' }, '50.00');
  });

  test('success: accepted first, stays SentToBiller, then the callback completes it once', async () => {
    expect(inquiry).toMatchObject({ billAmount: '50.00', serviceFee: '2.50', totalAmount: '52.50' });
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'SentToBiller', totalAmount: '52.50' });
    expect(await paylink.statuses(body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller']);
    expect(balance()).toEqual(['947.50', '52.50']);

    await waitFor(async () => (await paymentStatus(body.reference)) === 'Completed');
    expect(await paylink.statuses(body.reference))
      .toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Completed']);
    expect(balance()).toEqual(['947.50', '0.00']);
    const { rows } = await paylink.pool.query(`
      SELECT authentication_result, is_canonical, processing_result
      FROM biller_callbacks WHERE external_reference = $1`, [body.reference]);
    expect(rows).toEqual([{
      authentication_result: 'VALID', is_canonical: true, processing_result: 'Processed',
    }]);
  });

  test('failure: a failed callback returns the money', async () => {
    await paylink.controlBiller({ mode: 'fail' });
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('SentToBiller');

    await waitFor(async () => (await paymentStatus(body.reference)) === 'Refunded');
    expect(await paylink.statuses(body.reference))
      .toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);
    expect(balance()).toEqual(['1000.00', '0.00']);
  });

  test('missing callback: after the silence deadline the payment becomes Unknown and stays held', async () => {
    await paylink.controlBiller({ mode: 'silent' });
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('SentToBiller');
    await wait(50);
    expect(await paymentStatus(body.reference)).toBe('SentToBiller');

    await paylink.afterMinutes(3);
    expect(await paymentStatus(body.reference)).toBe('Unknown');
    expect(balance()).toEqual(['947.50', '52.50']);
    const { rows: retries } = await paylink.pool.query(`
      SELECT payment_retries.attempt_number, payment_retries.outcome_type
      FROM payment_retries JOIN payments ON payments.id = payment_retries.payment_id
      WHERE payments.reference = $1 ORDER BY attempt_number`, [body.reference]);
    expect(retries).toEqual([
      { attempt_number: 1, outcome_type: 'Accepted' },
      { attempt_number: 2, outcome_type: null },
      { attempt_number: 3, outcome_type: null },
    ]);
  });

  test('an unsigned callback is refused and recorded while the payment keeps waiting', async () => {
    await paylink.controlBiller({ mode: 'silent' });
    const { body } = await paylink.pay(inquiry.inquiryId);
    const raw = JSON.stringify(callbackPayload(body.reference));

    const response = await sendCallback(paylink, raw, '0'.repeat(64));
    expect(response.status).toBe(401);
    expect(await paymentStatus(body.reference)).toBe('SentToBiller');
    const { rows } = await paylink.pool.query(`
      SELECT authentication_result, is_canonical, processing_result, payment_id
      FROM biller_callbacks WHERE external_reference = $1`, [body.reference]);
    expect(rows).toEqual([{
      authentication_result: 'INVALID', is_canonical: false, processing_result: 'Rejected', payment_id: null,
    }]);
  });

  test('a signed callback for an unknown payment is recorded as unmatched', async () => {
    const raw = JSON.stringify(callbackPayload('PL-UNKNOWN-REF'));

    const response = await sendCallback(paylink, raw);
    expect(response.status).toBe(404);
    const { rows } = await paylink.pool.query(`
      SELECT authentication_result, is_canonical, processing_result, payment_id
      FROM biller_callbacks WHERE external_reference = 'PL-UNKNOWN-REF'`);
    expect(rows).toEqual([{
      authentication_result: 'VALID', is_canonical: false, processing_result: 'Unmatched', payment_id: null,
    }]);
  });

  test('a valid callback completes the payment and a repeated one is ignored and recorded', async () => {
    await paylink.controlBiller({ mode: 'silent' });
    const { body } = await paylink.pay(inquiry.inquiryId);
    const raw = JSON.stringify(callbackPayload(body.reference));

    const first = await sendCallback(paylink, raw);
    expect([first.status, await first.json()])
      .toEqual([200, expect.objectContaining({ processed: true, status: 'Completed' })]);
    const second = await sendCallback(paylink, raw);
    expect([second.status, await second.json()])
      .toEqual([200, expect.objectContaining({ processed: false, status: 'Duplicate' })]);

    expect(await paymentStatus(body.reference)).toBe('Completed');
    expect(balance()).toEqual(['947.50', '0.00']);
    const { rows } = await paylink.pool.query(`
      SELECT authentication_result, is_canonical, processing_result
      FROM biller_callbacks WHERE external_reference = $1
      ORDER BY received_at, is_canonical DESC`, [body.reference]);
    expect(rows).toEqual([
      { authentication_result: 'VALID', is_canonical: true, processing_result: 'Processed' },
      { authentication_result: 'VALID', is_canonical: false, processing_result: 'Duplicate' },
    ]);
    const { rows: [history] } = await paylink.pool.query(`
      SELECT COUNT(*)::int AS count FROM payment_state_history
      JOIN payments ON payments.id = payment_id
      WHERE payments.reference = $1 AND new_state = 'Completed'`, [body.reference]);
    expect(history.count).toBe(1);
  });
});
