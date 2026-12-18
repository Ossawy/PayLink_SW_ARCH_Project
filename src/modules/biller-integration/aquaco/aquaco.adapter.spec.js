import { once } from 'node:events';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { createAquaCoMock } from '../../../../mocks/aquaco/server.js';
import { Money } from '../../../shared/money/money.js';
import { AquaCoAdapter } from './aquaco.adapter.js';

describe('AquaCoAdapter', () => {
  let mock;
  let url;
  let adapter;
  const control = (settings) => fetch(`${url}/control`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(settings),
  });

  beforeAll(async () => {
    mock = createAquaCoMock({ delayMs: 0 }).listen(0, '127.0.0.1');
    await once(mock, 'listening');
    url = `http://127.0.0.1:${mock.address().port}`;
    adapter = new AquaCoAdapter({ url, timeoutMs: 1000 });
  });
  afterAll(() => mock?.close());
  beforeEach(() => control({ mode: 'normal', delayMs: 0 }));

  test('inquires a water bill through the BillerGateway interface', async () => {
    const bill = await adapter.inquire({ inputs: { accountNumber: '12345678' } });
    expect(bill).toMatchObject({
      accountReference: '12345678',
      billAmount: expect.any(Money),
      customerName: 'Omar Hassan',
    });
    expect(bill.billAmount.toString()).toBe('420.00');
  });

  test('turns a missing account into BILL_NOT_FOUND', async () => {
    await expect(adapter.inquire({ inputs: { accountNumber: '404' } }))
      .rejects.toMatchObject({ code: 'BILL_NOT_FOUND' });
  });

  test('pays a bill and returns a confirmed outcome', async () => {
    const outcome = await adapter.submitPayment({
      paymentReference: 'PL-AQUA-1',
      accountReference: '12345678',
      billAmount: new Money('420.00'),
    });
    expect(outcome.type).toBe('Confirmed');
    expect(outcome.billerReference).toMatch(/^AQ-/);
  });

  test('reports the status of a known payment', async () => {
    const outcome = await adapter.queryStatus({ paymentReference: 'PL-AQUA-1' });
    expect(outcome.type).toBe('Confirmed');
  });

  test('maps a refusal to a clear customer message', async () => {
    await control({ mode: 'refuse' });
    const outcome = await adapter.submitPayment({
      paymentReference: 'PL-AQUA-2',
      accountReference: '22222222',
      billAmount: new Money('420.00'),
    });
    expect(outcome).toMatchObject({
      type: 'Refused',
      providerErrorCode: 'AQ-ACCOUNT-BLOCKED',
      reasonCode: 'ACCOUNT_BLOCKED',
      customerMessage: 'The water account is blocked.',
    });
  });

  test('refuses an amount above the bill with a clear reason', async () => {
    const outcome = await adapter.submitPayment({
      paymentReference: 'PL-AQUA-3',
      accountReference: '33333333',
      billAmount: new Money('500.00'),
    });
    expect(outcome).toMatchObject({
      type: 'Refused',
      reasonCode: 'AMOUNT_ABOVE_BILL',
      customerMessage: 'The payment amount is higher than the water bill.',
    });
  });

  test('returns Indeterminate when the biller times out', async () => {
    await control({ mode: 'slow', delayMs: 100 });
    const quick = new AquaCoAdapter({ url, timeoutMs: 20 });
    const outcome = await quick.submitPayment({
      paymentReference: 'PL-AQUA-4', accountReference: '44444444', billAmount: new Money('420.00'),
    });
    expect(outcome.type).toBe('Indeterminate');
    await expect(quick.inquire({ inputs: { accountNumber: '44444444' } }))
      .rejects.toMatchObject({ code: 'BILLER_UNAVAILABLE' });
  });

  test('does not crash on broken XML', async () => {
    await control({ mode: 'broken' });
    const outcome = await adapter.submitPayment({
      paymentReference: 'PL-AQUA-5', accountReference: '55555555', billAmount: new Money('420.00'),
    });
    expect(outcome.type).toBe('Indeterminate');
    await expect(adapter.inquire({ inputs: { accountNumber: '55555555' } }))
      .rejects.toMatchObject({ code: 'BILLER_UNAVAILABLE' });
  });

  test('returns Indeterminate for an unknown payment status', async () => {
    const outcome = await adapter.queryStatus({ paymentReference: 'PL-UNKNOWN-REF' });
    expect(outcome.type).toBe('Indeterminate');
  });
});
