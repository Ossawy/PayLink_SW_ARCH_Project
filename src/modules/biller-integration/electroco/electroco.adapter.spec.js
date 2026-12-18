import { once } from 'node:events';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { createElectroCoMock } from '../../../../mocks/electroco/server.js';
import { Money } from '../../../shared/money/money.js';
import { ElectroCoAdapter } from './electroco.adapter.js';

// These tests use the real mock server over HTTP. Both versions of ElectroCo's API must pass all of them.
const payment = { paymentReference: 'PL-1', accountReference: '12345678', billAmount: new Money('350.00') };
let mock;
let url;
let adapter;

const setMode = (mode, delayMs) => fetch(`${url}/control`, { method: 'POST', body: JSON.stringify({ mode, delayMs }) });

beforeAll(async () => {
  mock = createElectroCoMock().listen(0, '127.0.0.1');
  await once(mock, 'listening');
  url = `http://127.0.0.1:${mock.address().port}`;
});

afterAll(() => {
  mock.closeAllConnections();
  mock.close();
});

describe.each(['v1', 'v2'])('ElectroCo API %s', (version) => {
  beforeEach(async () => {
    await setMode('normal');
    adapter = new ElectroCoAdapter({ url, timeoutMs: 200, version });
    payment.paymentReference = `PL-${Math.random()}`;
  });

  test('an inquiry returns the bill in PayLink words', async () => {
    const bill = await adapter.inquire({ inputs: { meterNumber: '12345678' } });

    expect(bill).toEqual({ accountReference: '12345678', billAmount: expect.any(Money), customerName: 'Mona Ahmed' });
    expect(bill.billAmount.toString()).toBe('350.00');
  });

  test('an unknown meter is BILL_NOT_FOUND', async () => {
    await expect(adapter.inquire({ inputs: { meterNumber: '404' } })).rejects.toMatchObject({ code: 'BILL_NOT_FOUND' });
  });

  test.each(['slow', 'broken', 'down'])('when ElectroCo is %s, an inquiry is unavailable and a payment is Indeterminate', async (mode) => {
    await setMode(mode, 400);

    await expect(adapter.inquire({ inputs: { meterNumber: '12345678' } })).rejects.toMatchObject({ code: 'BILLER_UNAVAILABLE' });
    expect(await adapter.submitPayment(payment)).toEqual({ type: 'Indeterminate', occurredAt: expect.any(Date) });
    expect(await adapter.queryStatus(payment)).toMatchObject({ type: 'Indeterminate' });
  });

  test('a paid bill is Confirmed, in less than 1 second', async () => {
    const start = Date.now();
    const outcome = await adapter.submitPayment(payment);

    expect(outcome).toEqual({ type: 'Confirmed', billerReference: expect.stringMatching(/^EC-/), occurredAt: expect.any(Date) });
    expect(Date.now() - start).toBeLessThan(1000);
  });

  test('the same reference is paid only once', async () => {
    const first = await adapter.submitPayment(payment);
    const second = await adapter.submitPayment(payment);

    expect(second.billerReference).toBe(first.billerReference);
  });

  test('a refusal has a clear reason, and stays refused', async () => {
    await setMode('refuse');
    const refused = {
      type: 'Refused', providerErrorCode: 'E17', reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.',
    };

    expect(await adapter.submitPayment(payment)).toMatchObject(refused);
    await setMode('normal');
    expect(await adapter.queryStatus(payment)).toMatchObject(refused);
  });

  test('after a timeout, a status query finds the real result', async () => {
    await setMode('slow', 400);
    expect(await adapter.submitPayment(payment)).toMatchObject({ type: 'Indeterminate' });

    await setMode('normal');
    expect(await adapter.queryStatus(payment)).toMatchObject({ type: 'Confirmed' });
  });

  test('a payment that ElectroCo does not know stays Indeterminate', async () => {
    expect(await adapter.queryStatus(payment)).toMatchObject({ type: 'Indeterminate' });
  });
});
