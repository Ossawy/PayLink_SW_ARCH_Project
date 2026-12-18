import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { createTopUpNetMock } from '../../../../mocks/topupnet/server.js';
import { Money } from '../../../shared/money/money.js';
import { TopUpNetAdapter } from './topupnet.adapter.js';

async function waitForOutcome(adapter, paymentReference, expectedType, timeoutMs = 1500) {
  const end = Date.now() + timeoutMs;
  let outcome;
  while (Date.now() < end) {
    outcome = await adapter.queryStatus({ paymentReference });
    if (outcome.type === expectedType) return outcome;
    await wait(10);
  }
  return outcome;
}

describe('TopUpNetAdapter', () => {
  let mock;
  let url;
  let adapter;

  const control = (settings) => fetch(`${url}/control`, {
    method: 'POST', body: JSON.stringify(settings),
  });
  const payRequest = (paymentReference, amount = '50.00') => ({
    paymentReference,
    accountReference: '01012345678',
    billAmount: new Money(amount),
  });

  beforeAll(async () => {
    mock = createTopUpNetMock({
      delayMs: 0, callbackDelayMs: 5, callbackUrl: 'http://127.0.0.1:9/callback',
    }).listen(0, '127.0.0.1');
    await once(mock, 'listening');
    url = `http://127.0.0.1:${mock.address().port}`;
    adapter = new TopUpNetAdapter({ url, timeoutMs: 1000 });
  });
  afterAll(() => {
    mock?.closeAllConnections();
    mock?.close();
  });
  beforeEach(() => control({ mode: 'normal', delayMs: 0, callbackDelayMs: 5 }));

  test('inquires for the chosen top-up amount', async () => {
    const bill = await adapter.inquire({
      inputs: { phoneNumber: '01012345678' }, amount: new Money('50.00'),
    });
    expect(bill).toMatchObject({ accountReference: '01012345678' });
    expect(bill.billAmount).toBeInstanceOf(Money);
    expect(bill.billAmount.toString()).toBe('50.00');
  });

  test.each([undefined, new Money('0'), new Money('-5.00')])(
    'refuses an inquiry without a positive amount (%s)', async (amount) => {
      await expect(adapter.inquire({ inputs: { phoneNumber: '01012345678' }, amount }))
        .rejects.toMatchObject({ code: 'AMOUNT_REQUIRED' });
    },
  );

  test('treats accepted as accepted, never as success', async () => {
    await control({ mode: 'silent' });
    const outcome = await adapter.submitPayment(payRequest('PL-ADAPTER-1'));
    expect(outcome).toMatchObject({
      type: 'Accepted', billerReference: expect.stringMatching(/^TN-/), occurredAt: expect.any(Date),
    });
    const status = await adapter.queryStatus({ paymentReference: 'PL-ADAPTER-1' });
    expect(status.type).toBe('Accepted');
  });

  test('maps a refusal to a clear customer message', async () => {
    await control({ mode: 'refuse' });
    const outcome = await adapter.submitPayment(payRequest('PL-ADAPTER-2'));
    expect(outcome).toMatchObject({
      type: 'Refused',
      providerErrorCode: 'TN-BLOCKED',
      reasonCode: 'TOPUP_REFUSED',
      customerMessage: 'The mobile operator refused this top-up.',
      occurredAt: expect.any(Date),
    });
  });

  test('returns Indeterminate on timeout and broken answers', async () => {
    await control({ mode: 'normal', delayMs: 100 });
    const quick = new TopUpNetAdapter({ url, timeoutMs: 20 });
    expect((await quick.submitPayment(payRequest('PL-ADAPTER-3'))).type).toBe('Indeterminate');
    await control({ mode: 'normal', delayMs: 0 });

    await control({ mode: 'broken' });
    expect((await adapter.submitPayment(payRequest('PL-ADAPTER-4'))).type).toBe('Indeterminate');
  });

  test('returns Indeterminate for an unknown status query', async () => {
    const outcome = await adapter.queryStatus({ paymentReference: 'PL-ADAPTER-UNKNOWN' });
    expect(outcome).toMatchObject({ type: 'Indeterminate', occurredAt: expect.any(Date) });
  });

  test('status query becomes Confirmed after the biller succeeds', async () => {
    const submitted = await adapter.submitPayment(payRequest('PL-ADAPTER-5'));
    expect(submitted.type).toBe('Accepted');
    const outcome = await waitForOutcome(adapter, 'PL-ADAPTER-5', 'Confirmed');
    expect(outcome).toMatchObject({ type: 'Confirmed', billerReference: submitted.billerReference });
  });

  test('status query becomes Refused after the biller fails', async () => {
    await control({ mode: 'fail' });
    const submitted = await adapter.submitPayment(payRequest('PL-ADAPTER-6'));
    expect(submitted.type).toBe('Accepted');
    const outcome = await waitForOutcome(adapter, 'PL-ADAPTER-6', 'Refused');
    expect(outcome).toMatchObject({
      type: 'Refused',
      providerErrorCode: 'TN-DELIVERY-FAILED',
      reasonCode: 'TOPUP_FAILED',
      customerMessage: 'The mobile top-up could not be delivered.',
    });
  });
});
