import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('payment outcome notifications', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink();
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.setBiller('normal');
    paylink.wallet.available = new Money('1000.00');
    paylink.wallet.held = new Money('0');
  });

  test('a completed payment creates one SMS and one push naming the payment reference', async () => {
    const inquiry = await paylink.inquire();
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('Completed');
    await paylink.settleEvents();

    const rows = await paylink.notifications(body.reference);
    expect(rows.map((row) => row.channel)).toEqual(['Push', 'SMS']);
    expect(rows.every((row) => row.status === 'Delivered' && row.retryCount === 0)).toBe(true);
    expect(rows.map((row) => row.templateKey)).toEqual(['payment_completed_push', 'payment_completed_sms']);
    for (const row of rows) expect(row.messageContent).toContain(body.reference);
  });

  test('a failed payment tells the customer the refusal reason in SMS and push', async () => {
    await paylink.setBiller('refuse');
    const inquiry = await paylink.inquire();
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body).toMatchObject({ status: 'Refunded', reason: 'This bill is already paid.' });
    await paylink.settleEvents();

    const rows = await paylink.notifications(body.reference);
    expect(rows.map((row) => row.channel)).toEqual(['Push', 'SMS']);
    expect(rows.every((row) => row.status === 'Delivered')).toBe(true);
    for (const row of rows) {
      expect(row.messageContent).toContain(body.reference);
      expect(row.messageContent).toContain('This bill is already paid.');
    }
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()]).toEqual(['1000.00', '0.00']);
  });

  test('an Unknown payment sends no final message', async () => {
    const inquiry = await paylink.inquire();
    await paylink.setBiller('down');
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('Unknown');
    await paylink.settleEvents();

    expect(await paylink.notifications(body.reference)).toEqual([]);
  });
});
