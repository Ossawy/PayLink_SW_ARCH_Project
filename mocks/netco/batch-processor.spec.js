import { describe, expect, it } from '@jest/globals';
import { processNetCoBatchCsv } from './batch-processor.js';

describe('NetCo mock overnight batch processor', () => {
  it('turns a daily payment CSV into a next-morning result CSV with Paid and configured Failed rows', () => {
    const batchCsv = [
      'paymentReference,accountReference,billAmount',
      'PAY-NET-1,ISP-1001,180.00',
      'PAY-NET-2,ISP-BLOCKED,250.00',
    ].join('\n');

    const resultCsv = processNetCoBatchCsv(batchCsv, {
      failAccounts: ['ISP-BLOCKED'],
    });

    const lines = resultCsv.trim().split('\n');
    expect(lines[0]).toBe('paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage');
    expect(lines[1]).toMatch(/^PAY-NET-1,NETCO-1,180\.00,Paid,,$/);
    expect(lines[2]).toMatch(/^PAY-NET-2,NETCO-2,250\.00,Failed,NET-REFUSED,NetCo refused this internet account\.$/);
  });
});
