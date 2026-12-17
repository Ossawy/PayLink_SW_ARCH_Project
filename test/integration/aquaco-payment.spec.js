import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

// A second biller (XML format) through the same API, database and payment code.
(serverUrl ? describe : describe.skip)('paying an AquaCo water bill', () => {
  let paylink;
  let inquiry;
  let accountNumber;
  let accountSequence = 0;
  const balance = () => [paylink.wallet.available.toString(), paylink.wallet.held.toString()];

  beforeAll(async () => {
    paylink = await startPayLink({ biller: 'aquaco' });
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.setBiller('normal', 0);
    accountSequence += 1;
    accountNumber = `1234${String(accountSequence).padStart(4, '0')}`;
    inquiry = await paylink.inquire({ accountNumber });
    paylink.wallet.available = new Money('1000.00');
    paylink.wallet.held = new Money('0');
  });

  test('success: shows the water bill and completes through the XML adapter', async () => {
    expect(inquiry).toMatchObject({ billAmount: '420.00', serviceFee: '2.50', totalAmount: '422.50' });
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Completed', totalAmount: '422.50' });
    expect(await paylink.statuses(body.reference))
      .toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Completed']);
    expect(balance()).toEqual(['577.50', '0.00']);
  });

  test('refusal: maps the AquaCo error and returns the money', async () => {
    await paylink.setBiller('refuse', 0);
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body).toMatchObject({ status: 'Refunded', reason: 'The water account is blocked.' });
    expect(balance()).toEqual(['1000.00', '0.00']);
  });

  test('broken XML keeps the money held instead of failing the payment', async () => {
    await paylink.setBiller('broken', 0);
    const { body } = await paylink.pay(inquiry.inquiryId);

    expect(body.status).toBe('Unknown');
    expect(balance()).toEqual(['577.50', '422.50']);
  });
});
