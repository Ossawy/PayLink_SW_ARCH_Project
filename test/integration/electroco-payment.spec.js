import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

// One full payment for each answer, through the real API, database and ElectroCo mock.
(serverUrl ? describe : describe.skip)('paying an ElectroCo bill', () => {
  let paylink;
  let inquiry;
  const balance = () => [paylink.wallet.available.toString(), paylink.wallet.held.toString()];

  beforeAll(async () => {
    paylink = await startPayLink();
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.setBiller('normal');
    inquiry = await paylink.inquire();
    paylink.wallet.available = new Money('1000.00');
    paylink.wallet.held = new Money('0');
  });

  test('success: shows 352.50, takes it, and completes', async () => {
    expect(inquiry).toMatchObject({ billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50' });
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Completed', totalAmount: '352.50', reason: null, completedAt: expect.any(String) });
    expect(balance()).toEqual(['647.50', '0.00']);
  });

  test('refusal: returns the full amount and gives a clear reason', async () => {
    await paylink.setBiller('refuse');
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Refunded', reason: 'This bill is already paid.' });
    expect(await paylink.statuses(body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);
    expect(balance()).toEqual(['1000.00', '0.00']);
  });

  test.each(['down', 'broken'])('when ElectroCo is %s, the money stays held', async (mode) => {
    await paylink.setBiller(mode);
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body.status).toBe('Unknown');
    expect(balance()).toEqual(['647.50', '352.50']);
  });

  test('a low balance: rejected, and ElectroCo never hears about it', async () => {
    paylink.wallet.available = new Money('100.00');
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Rejected', reason: 'There is not enough money in the wallet.' });
    expect(await paylink.askBiller(body.reference)).toMatchObject({ error_code: 'E05' });
  });
});
