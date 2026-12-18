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
  const control = (settings) => fetch(`${url}/control`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(settings),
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

  test('can be switched to refuse or stop answering', async () => {
    await control({ mode: 'refuse' });
    const refused = await post('/soap/payment', `
      <AquaPaymentRequest>
        <paymentReference>REF-REFUSE</paymentReference>
        <accountNumber>22222222</accountNumber>
        <amount>420.00</amount>
      </AquaPaymentRequest>`);
    expect(await refused.text()).toContain('AQ-ACCOUNT-BLOCKED');

    await control({ mode: 'down' });
    await expect(post('/soap/inquiry', '<AquaInquiryRequest><accountNumber>12345678</accountNumber></AquaInquiryRequest>'))
      .rejects.toThrow();
    await control({ mode: 'normal' });
  });

  const pay = (reference, accountNumber, amount = '420.00') => post('/soap/payment', `
    <AquaPaymentRequest>
      <paymentReference>${reference}</paymentReference>
      <accountNumber>${accountNumber}</accountNumber>
      <amount>${amount}</amount>
    </AquaPaymentRequest>`);

  test('replays the original receipt when a successful payment is repeated', async () => {
    const first = await pay('REF-REPLAY-SUCCESS', '33333333');
    const firstText = await first.text();
    expect(firstText).toContain('<status>PAID</status>');

    const replay = await pay('REF-REPLAY-SUCCESS', '33333333');
    expect(replay.status).toBe(200);
    expect(await replay.text()).toBe(firstText);

    const inquiry = await post('/soap/inquiry', `
      <AquaInquiryRequest><accountNumber>33333333</accountNumber></AquaInquiryRequest>`);
    expect(inquiry.status).toBe(200);
  });

  test('refuses another reference only when the account already paid successfully', async () => {
    const first = await pay('REF-PAID-ONE', '55555555');
    expect(await first.text()).toContain('<status>PAID</status>');
    const second = await pay('REF-PAID-TWO', '55555555');
    expect(await second.text()).toContain('AQ-ALREADY-PAID');
  });

  test('keeps a refusal for replay and lets a fresh reference succeed after refusal mode', async () => {
    await control({ mode: 'refuse' });
    try {
      const refused = await pay('REF-REFUSED-REPLAY', '44444444');
      const refusedText = await refused.text();
      expect(refusedText).toContain('<status>REFUSED</status>');
      expect(refusedText).toContain('AQ-ACCOUNT-BLOCKED');

      await control({ mode: 'normal' });
      const fresh = await pay('REF-FRESH-AFTER-REFUSAL', '44444444');
      const freshText = await fresh.text();
      expect(freshText).toContain('<status>PAID</status>');

      const replay = await pay('REF-REFUSED-REPLAY', '44444444');
      expect(await replay.text()).toBe(refusedText);
    } finally {
      await control({ mode: 'normal' });
    }
  });

  test('answers broken content in broken mode', async () => {
    await control({ mode: 'broken' });
    const response = await post('/soap/inquiry', `
      <AquaInquiryRequest><accountNumber>12345678</accountNumber></AquaInquiryRequest>`);
    expect(await response.text()).toContain('<html>');
    await control({ mode: 'normal' });
  });
});
