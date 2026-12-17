import { once } from 'node:events';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { createAquaCoMock } from '../../../../mocks/aquaco/server.js';
import { Money } from '../../../shared/money/money.js';
import { AquaCoAdapter } from './aquaco.adapter.js';

describe('AquaCoAdapter', () => {
  let mock;
  let adapter;

  beforeAll(async () => {
    mock = createAquaCoMock({ delayMs: 0 }).listen(0, '127.0.0.1');
    await once(mock, 'listening');
    const url = `http://127.0.0.1:${mock.address().port}`;
    adapter = new AquaCoAdapter({ url, timeoutMs: 1000 });
  });
  afterAll(() => mock?.close());

  test('inquires a water bill through the BillerGateway interface', async () => {
    const bill = await adapter.inquire({ inputs: { accountNumber: '12345678' } });
    expect(bill).toMatchObject({
      accountReference: '12345678',
      billAmount: expect.any(Money),
      customerName: 'Omar Hassan',
    });
    expect(bill.billAmount.toString()).toBe('420.00');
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
});
