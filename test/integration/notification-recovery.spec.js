import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

// Review regression for #58: a committed notification can be left unsent by an API stop.
(serverUrl ? describe : describe.skip)('notification recovery after a restart', () => {
  let paylink;

  beforeAll(async () => {
    const previous = process.env.NOTIFICATION_JOBS_SECONDS;
    process.env.NOTIFICATION_JOBS_SECONDS = '3600';
    try {
      paylink = await startPayLink({ notificationFailures: 'SMS' });
    } finally {
      if (previous === undefined) delete process.env.NOTIFICATION_JOBS_SECONDS;
      else process.env.NOTIFICATION_JOBS_SECONDS = previous;
    }
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('an unsent committed row is picked up as an initial attempt and still gets three retries', async () => {
    const inquiry = await paylink.inquire();
    const { body } = await paylink.pay(inquiry.inquiryId);
    expect(body.status).toBe('Completed');
    await paylink.settleEvents();

    // Leave one committed Pending notification that was never attempted, as after an API stop.
    await paylink.pool.query(`
      DELETE FROM notifications WHERE payment_id = (SELECT id FROM payments WHERE reference = $1)
    `, [body.reference]);
    await paylink.pool.query(`
      INSERT INTO notifications (payment_id, recipient_id, event_type, channel, destination_ref,
        template_key, rendered_subject, message_content, status, retry_count, next_retry_at)
      SELECT payments.id, payments.customer_id, 'PaymentCompleted', 'SMS', '+201000000000',
        'payment_completed_sms', NULL, 'PayLink: payment ' || payments.reference || ' completed.',
        'Pending', 0, CURRENT_TIMESTAMP - INTERVAL '1 second'
      FROM payments WHERE payments.reference = $1
    `, [body.reference]);

    const sms = async () => (await paylink.notifications(body.reference)).find((row) => row.channel === 'SMS');
    expect(await sms()).toMatchObject({
      status: 'Pending', retryCount: 0, firstAttemptAt: null, lastErrorCode: null,
    });

    const firstRunAt = await paylink.afterMinutes(0);
    expect(await sms()).toMatchObject({
      status: 'Pending',
      retryCount: 0,
      firstAttemptAt: firstRunAt,
      nextRetryAt: new Date(firstRunAt.getTime() + 60_000),
      lastErrorCode: 'SMS_PROVIDER_DOWN',
    });

    await paylink.afterMinutes(1.1);
    expect(await sms()).toMatchObject({ status: 'Pending', retryCount: 1 });

    await paylink.afterMinutes(5.1);
    expect(await sms()).toMatchObject({ status: 'Pending', retryCount: 2 });

    await paylink.afterMinutes(15.1);
    expect(await sms()).toMatchObject({
      status: 'Undelivered', retryCount: 3, nextRetryAt: null, deliveredAt: null,
    });
    expect(await paylink.balance()).toEqual(['647.50', '0.00']);
  }, 30_000);
});
