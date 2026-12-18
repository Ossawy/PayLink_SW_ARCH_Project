import { describe, expect, it, jest } from '@jest/globals';
import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { Money } from '../../../shared/money/money.js';
import { ReconciliationScheduler } from './reconciliation-scheduler.js';
import { ReconciliationService } from './reconciliation.service.js';

function createInMemoryRepo() {
  const settlementRecords = [];
  const reports = [];
  const results = [];

  return {
    settlementRecords,
    reports,
    results,
    async importSettlementRecords(_tx, { billerId, settlementDate, sourceReference, records, importedAt }) {
      let insertedCount = 0;
      let skippedCount = 0;
      for (const row of records) {
        const exists = settlementRecords.some(
          (item) => item.billerId === billerId
            && item.settlementDate === settlementDate
            && item.externalReference === row.externalReference,
        );
        if (exists) {
          skippedCount += 1;
        } else {
          insertedCount += 1;
          settlementRecords.push({
            id: `sr-${settlementRecords.length + 1}`,
            billerId,
            settlementDate,
            sourceReference,
            importedAt,
            ...row,
          });
        }
      }
      return { insertedCount, skippedCount };
    },
    async findSettlementRecords(_tx, billerId, settlementDate) {
      return settlementRecords.filter((r) => r.billerId === billerId && r.settlementDate === settlementDate);
    },
    async findReportByBillerAndDate(_tx, billerId, reportDate) {
      const report = reports.find((r) => r.billerId === billerId && r.reportDate === reportDate);
      if (!report) return null;
      return { ...report, results: results.filter((res) => res.reportId === report.id) };
    },
    async createReport(_tx, { billerId, reportDate, generatedAt }) {
      if (reports.some((r) => r.billerId === billerId && r.reportDate === reportDate)) return null;
      const report = { id: `rep-${reports.length + 1}`, billerId, reportDate, generatedAt };
      reports.push(report);
      return report;
    },
    async saveResults(_tx, reportId, rows) {
      const saved = rows.map((row, idx) => ({ id: `res-${results.length + idx + 1}`, reportId, ...row }));
      results.push(...saved);
      return saved;
    },
    async listReports() {
      return reports;
    },
    async findReportById(_tx, id) {
      const report = reports.find((r) => r.id === id);
      if (!report) return null;
      return { ...report, results: results.filter((res) => res.reportId === report.id) };
    },
  };
}

describe('ReconciliationService & ReconciliationScheduler', () => {
  const billerId = '00000000-0000-4000-8000-000000000020';

  function setup(payments = []) {
    const repo = createInMemoryRepo();
    const transactions = { run: (work) => work({}) };
    const catalog = {
      getBiller: jest.fn(async (id) => ({ id, code: 'ELECTROCO', name: 'ElectroCo', adapterCode: 'ELECTROCO', active: true })),
      list: jest.fn(async () => [{ id: billerId, code: 'ELECTROCO', name: 'ElectroCo', adapterCode: 'ELECTROCO', active: true }]),
    };
    const paymentQuery = {
      findForReconciliation: jest.fn(async () => payments),
    };
    const paymentOutcomes = {
      applyOutcome: jest.fn(async () => ({ applied: true, status: PAYMENT_STATUS.COMPLETED, ignoredReason: null })),
    };
    const audit = { record: jest.fn(async () => {}) };
    const fileStore = {
      readForBillerDate: jest.fn(async () => null),
    };
    const service = new ReconciliationService(
      catalog, paymentQuery, paymentOutcomes, audit, transactions, repo, fileStore,
    );
    return { service, repo, catalog, paymentQuery, paymentOutcomes, audit, fileStore };
  }

  it('imports settlement files idempotently and returns one report when run twice for the same day', async () => {
    const { service, repo, paymentQuery, paymentOutcomes, audit } = setup([
      {
        id: 'p-1',
        reference: 'PAY-1',
        billerId,
        status: PAYMENT_STATUS.COMPLETED,
        billAmount: new Money('350.00'),
      },
    ]);
    const csv = 'externalReference,amount,outcome\nPAY-1,350.00,Paid\n';

    const first = await service.runForBiller({ billerId, settlementDate: '2026-12-17', settlementCsv: csv });
    const second = await service.runForBiller({ billerId, settlementDate: '2026-12-17', settlementCsv: csv });

    expect(repo.settlementRecords).toHaveLength(1);
    expect(repo.reports).toHaveLength(1);
    expect(first.id).toBe(second.id);
    expect(first.results).toHaveLength(1);
    expect(first.results[0].resultType).toBe('Matched');
    expect(paymentQuery.findForReconciliation).toHaveBeenCalledTimes(1);
    expect(paymentOutcomes.applyOutcome).not.toHaveBeenCalled();
    expect(audit.record).toHaveBeenCalledTimes(1);
  });

  it('applies settlement outcomes only for Unknown payments and flags finished payments without changing them', async () => {
    const { service, paymentOutcomes } = setup([
      { id: 'p-unk', reference: 'PAY-UNK', billerId, status: PAYMENT_STATUS.UNKNOWN, billAmount: new Money('200.00') },
      { id: 'p-fail', reference: 'PAY-FAIL', billerId, status: PAYMENT_STATUS.FAILED, billAmount: new Money('150.00') },
    ]);
    const csv = [
      'externalReference,amount,outcome',
      'PAY-UNK,200.00,Paid',
      'PAY-FAIL,150.00,Paid',
    ].join('\n');

    const report = await service.runForBiller({ billerId, settlementDate: '2026-12-17', settlementCsv: csv });

    expect(paymentOutcomes.applyOutcome).toHaveBeenCalledTimes(1);
    expect(paymentOutcomes.applyOutcome).toHaveBeenCalledWith(expect.objectContaining({
      paymentReference: 'PAY-UNK',
      source: 'Settlement',
    }));
    expect(report.results.find((r) => r.paymentId === 'p-fail').resultType).toBe('StatusMismatch');
  });

  it('refuses to reconcile or refund Unknown payments when no settlement file exists (manual and nightly)', async () => {
    const { service, repo, paymentOutcomes } = setup([
      { id: 'p-unk', reference: 'PAY-UNK', billerId, status: PAYMENT_STATUS.UNKNOWN, billAmount: new Money('200.00') },
    ]);

    await expect(service.runForBiller({ billerId, settlementDate: '2026-12-17' }))
      .rejects.toMatchObject({ code: 'SETTLEMENT_FILE_NOT_FOUND' });
    expect(paymentOutcomes.applyOutcome).not.toHaveBeenCalled();
    expect(repo.reports).toHaveLength(0);

    const nightlyReports = await service.runNightly('2026-12-17');
    expect(nightlyReports).toEqual([]);
    expect(paymentOutcomes.applyOutcome).not.toHaveBeenCalled();
    expect(repo.reports).toHaveLength(0);
  });

  it('does not let an interim (isFinalSettlement: false) run block a subsequent final settlement run', async () => {
    const { service, repo, paymentOutcomes } = setup([
      { id: 'p-unk', reference: 'PAY-UNK', billerId, status: PAYMENT_STATUS.UNKNOWN, billAmount: new Money('200.00') },
    ]);
    const interimCsv = 'externalReference,amount,outcome\n';
    const finalCsv = 'externalReference,amount,outcome\nPAY-UNK,200.00,Paid\n';

    const interim = await service.runForBiller({
      billerId,
      settlementDate: '2026-12-17',
      settlementCsv: interimCsv,
      isFinalSettlement: false,
    });
    expect(interim.id).toBeNull();
    expect(interim.isFinalSettlement).toBe(false);
    expect(paymentOutcomes.applyOutcome).not.toHaveBeenCalled();
    expect(repo.reports).toHaveLength(0);

    const finalReport = await service.runForBiller({
      billerId,
      settlementDate: '2026-12-17',
      settlementCsv: finalCsv,
      isFinalSettlement: true,
    });
    expect(finalReport.id).not.toBeNull();
    expect(paymentOutcomes.applyOutcome).toHaveBeenCalledTimes(1);
    expect(paymentOutcomes.applyOutcome).toHaveBeenCalledWith(expect.objectContaining({
      paymentReference: 'PAY-UNK',
      source: 'Settlement',
    }));
    expect(repo.reports).toHaveLength(1);
  });

  it('refuses a final run with no file even when earlier interim rows were imported', async () => {
    const { service, repo, paymentOutcomes } = setup([
      { id: 'p-1', reference: 'PAY-1', billerId, status: PAYMENT_STATUS.COMPLETED, billAmount: new Money('100.00') },
      { id: 'p-unk', reference: 'PAY-UNK', billerId, status: PAYMENT_STATUS.UNKNOWN, billAmount: new Money('200.00') },
    ]);
    const earlyCsv = 'externalReference,amount,outcome\nPAY-1,100.00,Paid\n';

    await service.runForBiller({
      billerId,
      settlementDate: '2026-12-17',
      settlementCsv: earlyCsv,
      isFinalSettlement: false,
    });
    expect(repo.settlementRecords).toHaveLength(1);

    await expect(service.runForBiller({
      billerId,
      settlementDate: '2026-12-17',
      isFinalSettlement: true,
    })).rejects.toMatchObject({ code: 'SETTLEMENT_FILE_NOT_FOUND' });
    expect(paymentOutcomes.applyOutcome).not.toHaveBeenCalled();
    expect(repo.reports).toHaveLength(0);
  });

  it('starts nightly reconciliation automatically when Cairo time reaches the schedule and can be disabled for worker migration', async () => {
    const runNightly = jest.fn(async () => []);
    const enabled = new ReconciliationScheduler(
      { runNightly },
      { enabled: true, hour: 2, minute: 0, pollIntervalMs: 60_000 },
    );

    await enabled.tick(new Date('2026-12-17T23:55:00Z')); // 01:55 Cairo
    expect(runNightly).not.toHaveBeenCalled();

    await enabled.tick(new Date('2026-12-18T00:01:00Z')); // 02:01 Cairo
    expect(runNightly).toHaveBeenCalledTimes(1);
    expect(runNightly).toHaveBeenCalledWith('2026-12-17', expect.any(Date));

    // Same Cairo day does not run twice
    await enabled.tick(new Date('2026-12-18T00:10:00Z'));
    expect(runNightly).toHaveBeenCalledTimes(1);

    const disabled = new ReconciliationScheduler(
      { runNightly },
      { enabled: false, hour: 2, minute: 0, pollIntervalMs: 60_000 },
    );
    disabled.onApplicationBootstrap();
    expect(disabled.timer).toBeUndefined();
  });
});
