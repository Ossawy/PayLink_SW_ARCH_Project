import { once } from 'node:events';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { createAquaCoMock } from './server.js';

describe('AquaCo mock server', () => {
  let mock;
  let url;

  beforeAll(async () => {
    mock = createAquaCoMock({ delayMs: 0 }).listen(0, '127.0.0.1');
    await once(mock, 'listening');
    url = `http://127.0.0.1:${mock.address().port}`;
  });
  afterAll(() => mock?.close());

  const post = (path, body) => fetch(url + path, {
    method: 'POST', headers: { 'content-type': 'application/xml' }, body,
  });

  test('answers a bill inquiry with SOAP-style XML', async () => {
    const response = await post('/soap/inquiry', `
      <AquaInquiryRequest><accountNumber>12345678</accountNumber></AquaInquiryRequest>`);
    const text = await response.text();
    expect(response.headers.get('content-type')).toMatch(/xml/);
    expect(text).toContain('<AquaInquiryResponse>');
    expect(text).toContain('<billAmount>420.00</billAmount>');
  });

  test('refuses a payment above the bill with its own error code', async () => {
    const response = await post('/soap/payment', `
      <AquaPaymentRequest>
        <paymentReference>REF-ABOVE</paymentReference>
        <accountNumber>12345678</accountNumber>
        <amount>500.00</amount>
      </AquaPaymentRequest>`);
    const text = await response.text();
    expect(text).toContain('AQ-AMOUNT-ABOVE-BILL');
    expect(text).toContain('REFUSED');
  });
});
