import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('GET /support/notifications', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink();
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('support can inspect delivered messages and customers cannot', async () => {
    const { inquiryId } = await paylink.inquire();
    const response = await paylink.pay(inquiryId);
    expect(response.body.status).toBe('Completed');
    await paylink.settleEvents();
    const { rows: [payment] } = await paylink.pool.query(
      'SELECT id FROM payments WHERE reference = $1', [response.body.reference],
    );

    const list = await fetch(`${paylink.url}/support/notifications?status=Delivered&channel=SMS`, {
      headers: { authorization: `Bearer ${await paylink.tokenOf('Support')}` },
    });
    expect(list.status).toBe(200);
    const rows = await list.json();
    expect(rows).toEqual([expect.objectContaining({
      paymentId: payment.id,
      paymentReference: response.body.reference,
      channel: 'SMS',
      status: 'Delivered',
      templateKey: 'payment_completed_sms',
      retryCount: 0,
    })]);
    expect(rows[0].messageContent).toContain(response.body.reference);

    const denied = await fetch(`${paylink.url}/support/notifications`, {
      headers: { authorization: `Bearer ${await paylink.tokenOf('Customer')}` },
    });
    expect(denied.status).toBe(403);

    const invalid = await fetch(`${paylink.url}/support/notifications?status=Unknown`, {
      headers: { authorization: `Bearer ${await paylink.tokenOf('Support')}` },
    });
    expect(invalid.status).toBe(400);
  });
});
