import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

// Hard case 5: the SMS provider is down, but the payment must still complete.
(serverUrl ? describe : describe.skip)('HC-05: a broken SMS provider never affects a payment', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink({ notificationFailures: 'SMS' });
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('the payment is Completed while the SMS retries three times and ends Undelivered', async () => {
    const inquiry = await paylink.inquire();
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('Completed');
    await paylink.settleEvents();

    const afterPayment = await paylink.notifications(body.reference);
    expect(afterPayment).toEqual([
      expect.objectContaining({ channel: 'Push', status: 'Delivered', retryCount: 0 }),
      expect.objectContaining({
        channel: 'SMS', status: 'Pending', retryCount: 0,
        lastErrorCode: 'SMS_PROVIDER_DOWN', nextRetryAt: expect.any(Date),
      }),
    ]);

    await paylink.afterMinutes(1.1);
    expect(await paylink.notifications(body.reference)).toEqual([
      expect.objectContaining({ channel: 'Push', status: 'Delivered', retryCount: 0 }),
      expect.objectContaining({
        channel: 'SMS', status: 'Pending', retryCount: 1,
        lastErrorCode: 'SMS_PROVIDER_DOWN', nextRetryAt: expect.any(Date),
      }),
    ]);

    await paylink.afterMinutes(5.1);
    expect((await paylink.notifications(body.reference)).find((row) => row.channel === 'SMS'))
      .toMatchObject({ status: 'Pending', retryCount: 2, lastErrorCode: 'SMS_PROVIDER_DOWN' });

    await paylink.afterMinutes(15.1);
    const sms = (await paylink.notifications(body.reference)).find((row) => row.channel === 'SMS');
    expect(sms).toMatchObject({
      status: 'Undelivered', retryCount: 3, lastErrorCode: 'SMS_PROVIDER_DOWN',
      nextRetryAt: null, deliveredAt: null,
    });

    const { rows: [payment] } = await paylink.pool.query(
      'SELECT status FROM payments WHERE reference = $1', [body.reference],
    );
    expect(payment.status).toBe('Completed');
    expect(await paylink.statuses(body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Completed']);
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()]).toEqual(['647.50', '0.00']);
  }, 30_000);
});
