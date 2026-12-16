import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

// Hard case 2: ElectroCo takes 12 seconds, but our limit is 10.
// The test uses 0.3 seconds. To try the real times, set HC02_TIMEOUT_MS=10000.
const timeoutMs = Number(process.env.HC02_TIMEOUT_MS ?? 300);
const billerDelayMs = timeoutMs * 1.2;

(serverUrl ? describe : describe.skip)('HC-02: a slow biller makes the payment Unknown', () => {
  let paylink;
  let reference;

  beforeAll(async () => {
    paylink = await startPayLink({ timeoutMs });
  }, 30_000);
  afterAll(() => paylink?.stop());

  test('the money stays held, and the customer is told that it is processing', async () => {
    const { inquiryId } = await paylink.inquire();
    await paylink.setBiller('slow', billerDelayMs);
    const start = Date.now();
    const { body } = await paylink.pay(inquiryId);
    ({ reference } = body);

    expect(body).toMatchObject({ status: 'Unknown', reason: 'Your payment is still processing. Your money is held safely.' });
    expect(Date.now() - start).toBeGreaterThanOrEqual(timeoutMs - 20);
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()]).toEqual(['647.50', '352.50']);
  }, 30_000);

  test('one minute later PayLink asks again, finds that it was paid, and completes it once', async () => {
    await paylink.setBiller('normal');
    expect(await paylink.askBiller(reference)).toMatchObject({ status: 'PAID' });
    await paylink.afterMinutes(1.1);

    expect(await paylink.statuses(reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Unknown', 'Completed']);
    expect([paylink.wallet.available.toString(), paylink.wallet.held.toString()]).toEqual(['647.50', '0.00']);
  });
});
