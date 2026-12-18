import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { processNetCoBatchCsv } from '../../../../mocks/netco/batch-processor.js';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { Money } from '../../../shared/money/money.js';
import { NetCoBatchService } from './netco-batch.service.js';
import { NETCO_ADAPTER_CODE, NetCoAdapter } from './netco.adapter.js';

describe('NetCoAdapter and NetCoBatchService end-to-end CSV flow', () => {
  let workDir;

  beforeAll(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'paylink-netco-'));
  });

  afterAll(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  it('inquires without a live HTTP call, writes one daily batch CSV, and settles Paid/Failed payments via PaymentOutcomePort', async () => {
    const adapter = new NetCoAdapter({ batchDir: workDir });
    expect(adapter.code).toBe(NETCO_ADAPTER_CODE);

    // 1. No live inquiry needed: customer supplies accountNumber + chosen bill amount
    const bill1 = await adapter.inquire({
      inputs: { accountNumber: 'ISP-1001' },
      amount: new Money('180.00'),
    });
    expect(bill1).toEqual({
      accountReference: 'ISP-1001',
      billAmount: new Money('180.00'),
    });

    // 2. Submitting payments queues them for the daily CSV and returns Accepted (never Completed immediately)
    const sub1 = await adapter.submitPayment({
      paymentReference: 'PAY-NET-1',
      accountReference: 'ISP-1001',
      billAmount: new Money('180.00'),
    });
    const sub2 = await adapter.submitPayment({
      paymentReference: 'PAY-NET-2',
      accountReference: 'ISP-BLOCKED',
      billAmount: new Money('250.00'),
    });
    expect(sub1.type).toBe(OUTCOME_TYPE.ACCEPTED);
    expect(sub2.type).toBe(OUTCOME_TYPE.ACCEPTED);

    // 3. Export one daily CSV file of payments
    const applyOutcome = jest.fn(async ({ outcome }) => ({
      applied: true,
      status: outcome.type === OUTCOME_TYPE.CONFIRMED ? 'Completed' : 'Refunded',
      ignoredReason: null,
    }));
    const batchService = new NetCoBatchService(adapter, { applyOutcome });
    const exported = await batchService.exportDailyBatch('2026-12-18');
    expect(exported.count).toBe(2);
    expect(exported.csv).toContain('PAY-NET-1,ISP-1001,180.00');
    expect(exported.csv).toContain('PAY-NET-2,ISP-BLOCKED,250.00');

    // 4. Mock NetCo produces next-morning result CSV
    const resultCsv = processNetCoBatchCsv(exported.csv, { failAccounts: ['ISP-BLOCKED'] });

    // 5. Next morning, PayLink reads the result CSV and forwards outcomes to PaymentOutcomePort
    const summary = await batchService.processResultCsv(resultCsv, {
      sourceReference: 'netco-result-2026-12-19.csv',
    });
    expect(summary.total).toBe(2);
    expect(summary.applied).toBe(2);

    expect(applyOutcome).toHaveBeenCalledTimes(2);
    expect(applyOutcome).toHaveBeenNthCalledWith(1, expect.objectContaining({
      paymentReference: 'PAY-NET-1',
      source: OUTCOME_SOURCE.SETTLEMENT,
      outcome: expect.objectContaining({
        type: OUTCOME_TYPE.CONFIRMED,
        billerReference: 'NETCO-1',
      }),
    }));
    expect(applyOutcome).toHaveBeenNthCalledWith(2, expect.objectContaining({
      paymentReference: 'PAY-NET-2',
      source: OUTCOME_SOURCE.SETTLEMENT,
      outcome: expect.objectContaining({
        type: OUTCOME_TYPE.REFUSED,
        providerErrorCode: 'NET-REFUSED',
      }),
    }));

    // 6. queryStatus reflects the resolved batch result
    const status1 = await adapter.queryStatus({ paymentReference: 'PAY-NET-1' });
    expect(status1.type).toBe(OUTCOME_TYPE.CONFIRMED);
  });
});
