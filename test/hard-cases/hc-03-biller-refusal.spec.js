import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

// Hard case 3: AquaCo refuses the payment with an error code.
(serverUrl ? describe : describe.skip)('HC-03: a refused payment gives all the money back', () => {
  let paylink;

  beforeAll(async () => {
    paylink = await startPayLink({ biller: 'aquaco' });
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('the payment is Refunded, the money goes back once, and one SMS gives the reason', async () => {
    const inquiry = await paylink.inquire();
    expect(inquiry.totalAmount).toBe('422.50');
    await paylink.setBiller('refuse');
    const { body: payment } = await paylink.pay(inquiry.inquiryId);

    expect(payment).toMatchObject({ status: 'Refunded', reason: 'The water account is blocked.' });
    expect(await paylink.statuses(payment.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);

    // The bill and the fee go back once, also after the later checks.
    await paylink.afterMinutes(20);
    expect(await paylink.balance()).toEqual(['1000.00', '0.00']);
    const { rows } = await paylink.pool.query(`
      SELECT movement_type AS type, available_delta AS available, held_delta AS held
      FROM ledger_entries JOIN payments ON payments.id = payment_id WHERE reference = $1 ORDER BY movement_type
    `, [payment.reference]);
    expect(rows).toEqual([
      { type: 'FundHold', available: '-422.50', held: '422.50' },
      { type: 'HoldRelease', available: '422.50', held: '-422.50' },
    ]);

    const messages = (await paylink.notifications(payment.reference)).filter(({ channel }) => channel === 'SMS');

    expect(messages).toEqual([expect.objectContaining({ status: 'Delivered' })]);
    expect(messages[0].messageContent).toContain(payment.reference);
    expect(messages[0].messageContent).toContain('The water account is blocked.');
  });
});
