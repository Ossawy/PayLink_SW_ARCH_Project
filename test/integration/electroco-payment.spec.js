import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { Logger } from '@nestjs/common';
import { serverUrl, startPayLink } from '../paylink-app.js';

// One full payment for each answer, through the real API, database and ElectroCo mock.
(serverUrl ? describe : describe.skip)('paying an ElectroCo bill', () => {
  let paylink;
  let inquiry;

  beforeAll(async () => {
    paylink = await startPayLink();
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.setBiller('normal');
    await paylink.newCustomer('1000.00');
    inquiry = await paylink.inquire();
  });

  test('success: shows 352.50, takes it, and completes', async () => {
    expect(inquiry).toMatchObject({ billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50' });
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Completed', totalAmount: '352.50', reason: null, completedAt: expect.any(String) });
    expect(await paylink.balance()).toEqual(['647.50', '0.00']);
  });

  test('refusal: returns the full amount and gives a clear reason', async () => {
    await paylink.setBiller('refuse');
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Refunded', reason: 'This bill is already paid.' });
    expect(await paylink.statuses(body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);
    expect(await paylink.balance()).toEqual(['1000.00', '0.00']);
  });

  test.each(['down', 'broken'])('when ElectroCo is %s, the money stays held', async (mode) => {
    await paylink.setBiller(mode);
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body.status).toBe('Unknown');
    expect(await paylink.balance()).toEqual(['647.50', '352.50']);
  });

  test('a low balance: rejected, and ElectroCo never hears about it', async () => {
    await paylink.newCustomer('100.00');
    inquiry = await paylink.inquire();
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Rejected', reason: 'There is not enough available money in the wallet.' });
    expect(await paylink.balance()).toEqual(['100.00', '0.00']);
    expect(await paylink.askBiller(body.reference)).toMatchObject({ error_code: 'E05' });
  });

  test('an error while finishing changes neither the payment nor the wallet, and PayLink recovers later', async () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    jest.spyOn(paylink.fees, 'recordFinancials').mockRejectedValueOnce(new Error('the database stopped'));
    expect((await paylink.pay(inquiry.inquiryId)).status).toBe(500);
    log.mockRestore();

    const { rows: [{ reference }] } = await paylink.pool.query('SELECT reference FROM payments WHERE inquiry_id = $1', [inquiry.inquiryId]);
    expect(await paylink.statuses(reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller']);
    expect(await paylink.balance()).toEqual(['647.50', '352.50']);

    await paylink.afterMinutes(3);
    await paylink.afterMinutes(5);
    expect((await paylink.statuses(reference)).at(-1)).toBe('Completed');
    expect(await paylink.balance()).toEqual(['647.50', '0.00']);
  });

  test('nobody can ask for a bill or pay without logging in', async () => {
    for (const path of ['/inquiries', '/payments', '/agent/payments']) {
      expect((await paylink.api.post(path)).status).toBe(401);
    }
  });

  test('a customer cannot pay with the inquiry of another customer', async () => {
    await paylink.newCustomer('1000.00');
    const { status, body } = await paylink.pay(inquiry.inquiryId);

    expect([status, body.code]).toEqual([404, 'INQUIRY_NOT_FOUND']);
    expect(await paylink.balance()).toEqual(['1000.00', '0.00']);
  });
});
