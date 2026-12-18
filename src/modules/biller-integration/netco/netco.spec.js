import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { processNetCoBatchCsv } from '../../../../mocks/netco/batch-processor.js';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { Money } from '../../../shared/money/money.js';
import { NetCoBatchService } from './netco-batch.service.js';
import { NETCO_ADAPTER_CODE, NetCoAdapter } from './netco.adapter.js';

const NETCO_BILLER_ID = '00000000-0000-4000-8000-000000000804';
const ELECTROCO_BILLER_ID = '00000000-0000-4000-8000-000000000801';

function createPorts(paymentsByRef) {
  const applyOutcome = jest.fn(async ({ outcome }) => ({
    applied: true,
    status: outcome.type === OUTCOME_TYPE.CONFIRMED ? 'Completed' : 'Refunded',
    ignoredReason: null,
  }));
  const paymentQueries = {
    getByReference: jest.fn(async (ref) => paymentsByRef.get(ref) ?? null),
  };
  const catalog = {
    getBiller: jest.fn(async (billerId) => {
      if (billerId === NETCO_BILLER_ID) {
        return { id: billerId, code: 'NETCO', name: 'NetCo', adapterCode: 'NETCO', active: true };
      }
      if (billerId === ELECTROCO_BILLER_ID) {
        return { id: billerId, code: 'ELECTROCO', name: 'ElectroCo', adapterCode: 'ELECTROCO', active: true };
      }
      throw new Error('BILLER_NOT_FOUND');
    }),
  };
  return { applyOutcome, paymentOutcomes: { applyOutcome }, paymentQueries, catalog };
}

describe('NetCoAdapter and NetCoBatchService end-to-end CSV flow', () => {
  let workDir;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'paylink-netco-'));
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  it('inquires without a live HTTP call, writes one daily batch CSV, and settles Paid/Failed payments via PaymentOutcomePort', async () => {
    const adapter = new NetCoAdapter({ batchDir: workDir });
    expect(adapter.code).toBe(NETCO_ADAPTER_CODE);

    const bill1 = await adapter.inquire({
      inputs: { accountNumber: 'ISP-1001' },
      amount: new Money('180.00'),
    });
    expect(bill1).toEqual({
      accountReference: 'ISP-1001',
      billAmount: new Money('180.00'),
    });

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

    const ports = createPorts(new Map([
      ['PAY-NET-1', { reference: 'PAY-NET-1', billerId: NETCO_BILLER_ID, billAmount: new Money('180.00') }],
      ['PAY-NET-2', { reference: 'PAY-NET-2', billerId: NETCO_BILLER_ID, billAmount: new Money('250.00') }],
    ]));
    const batchService = new NetCoBatchService(adapter, ports.paymentOutcomes, ports.paymentQueries, ports.catalog);

    const exported = await batchService.exportDailyBatch('2026-12-18');
    expect(exported.count).toBe(2);
    expect(exported.alreadyExisted).toBe(false);
    expect(exported.csv).toContain('PAY-NET-1,ISP-1001,180.00');
    expect(exported.csv).toContain('PAY-NET-2,ISP-BLOCKED,250.00');

    const resultCsv = processNetCoBatchCsv(exported.csv, { failAccounts: ['ISP-BLOCKED'] });

    const summary = await batchService.processResultCsv(resultCsv, {
      sourceReference: 'netco-result-2026-12-19.csv',
    });
    expect(summary).toEqual({ total: 2, applied: 2, mismatches: [] });

    expect(ports.applyOutcome).toHaveBeenCalledTimes(2);
    expect(ports.applyOutcome).toHaveBeenNthCalledWith(1, expect.objectContaining({
      paymentReference: 'PAY-NET-1',
      source: OUTCOME_SOURCE.SETTLEMENT,
      outcome: expect.objectContaining({
        type: OUTCOME_TYPE.CONFIRMED,
        billerReference: 'NETCO-1',
      }),
    }));
    expect(ports.applyOutcome).toHaveBeenNthCalledWith(2, expect.objectContaining({
      paymentReference: 'PAY-NET-2',
      source: OUTCOME_SOURCE.SETTLEMENT,
      outcome: expect.objectContaining({
        type: OUTCOME_TYPE.REFUSED,
        providerErrorCode: 'NET-REFUSED',
      }),
    }));

    const status1 = await adapter.queryStatus({ paymentReference: 'PAY-NET-1' });
    expect(status1.type).toBe(OUTCOME_TYPE.CONFIRMED);
  });

  it('retains accepted queued payments across process restarts and makes repeat exports for the same date idempotent', async () => {
    const adapterBeforeRestart = new NetCoAdapter({ batchDir: workDir });
    await adapterBeforeRestart.submitPayment({
      paymentReference: 'PAY-NET-RESTART-1',
      accountReference: 'ISP-2001',
      billAmount: new Money('320.00'),
    });

    // Simulate a process restart by constructing a fresh adapter instance pointing at batchDir.
    const adapterAfterRestart = new NetCoAdapter({ batchDir: workDir });
    const ports = createPorts(new Map());
    const batchService = new NetCoBatchService(
      adapterAfterRestart,
      ports.paymentOutcomes,
      ports.paymentQueries,
      ports.catalog,
    );

    const firstExport = await batchService.exportDailyBatch('2026-12-18');
    expect(firstExport.count).toBe(1);
    expect(firstExport.alreadyExisted).toBe(false);
    expect(firstExport.csv).toContain('PAY-NET-RESTART-1,ISP-2001,320.00');

    // A repeat export for the same date must return the existing CSV without overwriting it.
    const repeatExport = await batchService.exportDailyBatch('2026-12-18');
    expect(repeatExport.alreadyExisted).toBe(true);
    expect(repeatExport.count).toBe(1);
    expect(repeatExport.csv).toBe(firstExport.csv);

    const fileOnDisk = await readFile(firstExport.filePath, 'utf8');
    expect(fileOnDisk).toBe(firstExport.csv);
  });

  it('rejects wrong-biller and amount-mismatched result rows without calling applyOutcome and records mismatches for review', async () => {
    const adapter = new NetCoAdapter({ batchDir: workDir });
    const ports = createPorts(new Map([
      ['PAY-OTHER-BILLER', { reference: 'PAY-OTHER-BILLER', billerId: ELECTROCO_BILLER_ID, billAmount: new Money('180.00') }],
      ['PAY-AMOUNT-DIFF', { reference: 'PAY-AMOUNT-DIFF', billerId: NETCO_BILLER_ID, billAmount: new Money('180.00') }],
      ['PAY-VALID-NETCO', { reference: 'PAY-VALID-NETCO', billerId: NETCO_BILLER_ID, billAmount: new Money('200.00') }],
    ]));
    const batchService = new NetCoBatchService(adapter, ports.paymentOutcomes, ports.paymentQueries, ports.catalog);

    const resultCsv = [
      'paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage',
      'PAY-OTHER-BILLER,NETCO-10,180.00,Paid,,',
      'PAY-AMOUNT-DIFF,NETCO-11,195.00,Paid,,',
      'PAY-VALID-NETCO,NETCO-12,200.00,Paid,,',
    ].join('\n');

    const summary = await batchService.processResultCsv(resultCsv, {
      sourceReference: 'netco-result-2026-12-19.csv',
    });

    expect(summary.total).toBe(3);
    expect(summary.applied).toBe(1);
    expect(summary.mismatches).toHaveLength(2);
    expect(summary.mismatches[0]).toMatchObject({
      reason: 'BILLER_MISMATCH',
      paymentReference: 'PAY-OTHER-BILLER',
      actualAdapterCode: 'ELECTROCO',
    });
    expect(summary.mismatches[1]).toMatchObject({
      reason: 'AMOUNT_MISMATCH',
      paymentReference: 'PAY-AMOUNT-DIFF',
      expectedBillAmount: '180.00',
      reportedBillAmount: '195.00',
    });

    expect(ports.applyOutcome).toHaveBeenCalledTimes(1);
    expect(ports.applyOutcome).toHaveBeenCalledWith(expect.objectContaining({
      paymentReference: 'PAY-VALID-NETCO',
    }));

    const mismatchLog = await readFile(join(workDir, 'netco-mismatches.jsonl'), 'utf8');
    expect(mismatchLog).toContain('BILLER_MISMATCH');
    expect(mismatchLog).toContain('AMOUNT_MISMATCH');
  });
});
