import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

// Hard case 1: the app sends the same payment twice, because the network was slow.
(serverUrl ? describe : describe.skip)('HC-01: a duplicate request is charged once', () => {
  let paylink;
  let inquiry;
  let reference;

  beforeAll(async () => {
    paylink = await startPayLink();
    inquiry = await paylink.inquire();
  }, 30_000);
  afterAll(() => paylink?.stop());

  const expectOneCharge = async () => {
    const { rows } = await paylink.pool.query('SELECT reference, status FROM payments');
    expect(rows).toEqual([{ reference, status: 'Completed' }]);
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()]).toEqual(['647.50', '0.00']);
  };

  test('two identical requests at the same moment create one payment and one charge', async () => {
    const [first, second] = await Promise.all([paylink.pay(inquiry.inquiryId, 'key-1'), paylink.pay(inquiry.inquiryId, 'key-1')]);

    expect([first.status, second.status]).toEqual([201, 201]);
    expect(second.body.reference).toBe(first.body.reference);
    ({ reference } = first.body);
    expect(await paylink.statuses(reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Completed']);
    await expectOneCharge();
  });

  test('the same request later returns the first result', async () => {
    const response = await paylink.pay(inquiry.inquiryId, 'key-1');

    expect(response.body).toMatchObject({ reference, status: 'Completed', totalAmount: '352.50' });
    await expectOneCharge();
  });

  test('the same key with another bill is refused', async () => {
    const other = await paylink.inquire();
    const response = await paylink.pay(other.inquiryId, 'key-1');

    expect([response.status, response.body.code]).toEqual([409, 'IDEMPOTENCY_KEY_REUSED']);
    await expectOneCharge();
  });
});
