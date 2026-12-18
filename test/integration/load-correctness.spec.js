import { randomUUID } from 'node:crypto';
import { expect, test } from '@jest/globals';
import { verifyPayments } from '../load/verify.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? test : test.skip)('reconciles benchmark payments and detects inquiries missing from the database', async () => {
  const paylink = await startPayLink({ funding: '500.00', timeoutMs: 1000 });
  try {
    const first = await paylink.inquire();
    const second = await paylink.inquire();
    expect((await paylink.pay(first.inquiryId).expect(201)).body.status).toBe('Completed');
    expect((await paylink.pay(second.inquiryId).expect(201)).body.status).toBe('Rejected');

    const databaseUrl = new URL(paylink.pool.options.connectionString);
    const inquiryIds = [first.inquiryId, second.inquiryId];
    await expect(verifyPayments(databaseUrl, inquiryIds)).resolves.toMatchObject({
      passed: true, checkedInquiries: 2, checkedWallets: 1, checkedMovements: 3, committedPayments: 1,
    });
    await expect(verifyPayments(databaseUrl, [...inquiryIds, randomUUID()])).resolves.toMatchObject({
      passed: false, missingInquiries: 1,
    });
  } finally {
    await paylink.stop();
  }
}, 30_000);
