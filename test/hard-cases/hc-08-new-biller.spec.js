import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('HC-08: process payments for a new biller through its adapter', () => {
  let paylink;
  const received = [];
  const adapter = {
    code: 'DEMO_INTERNET',
    async inquire({ inputs }) {
      return { accountReference: inputs.accountNumber, billAmount: new Money('200.01'), customerName: 'Demo' };
    },
    async submitPayment({ paymentReference }) {
      received.push(paymentReference);
      return { type: 'Confirmed', billerReference: 'demo-receipt' };
    },
  };
  beforeAll(async () => {
    paylink = await startPayLink({ funding: '300.00', extraAdapters: [adapter] });
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('an adapter and catalog configuration are sufficient for inquiry and capture', async () => {
    const { rows: [service] } = await paylink.pool.query(`
      WITH biller AS (
        INSERT INTO billers (code,name,adapter_code,active) VALUES ('DEMO','Demo Internet',$1,true) RETURNING id
      )
      INSERT INTO biller_services (biller_id,category_id,name,required_input_fields,active)
      SELECT biller.id, service_categories.id, 'Internet test', '["accountNumber"]', true
      FROM biller CROSS JOIN service_categories WHERE service_categories.name='Internet' RETURNING id
    `, [adapter.code]);
    const inquiry = await paylink.inquire(service.id, { accountNumber: '12345678' });
    expect(inquiry).toMatchObject({ billAmount: '200.01', serviceFee: '4.00', totalAmount: '204.01' });
    const response = await paylink.pay(inquiry.inquiryId);
    expect(response.status).toBe(201);
    expect(response.body.status).toBe('Completed');
    expect(received).toEqual([response.body.reference]);
    expect(await paylink.wallet.overview(paylink.customerId)).toMatchObject({ available: '95.99', held: '0.00' });
  });
});
