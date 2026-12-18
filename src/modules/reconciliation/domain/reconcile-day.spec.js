import { describe, expect, it } from '@jest/globals';
import { OUTCOME_SOURCE, OUTCOME_TYPE, PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { Money } from '../../../shared/money/money.js';
import { RECONCILIATION_RESULT_TYPE, reconcileDay } from './reconcile-day.js';

const NOW = new Date('2026-12-18T00:05:00Z');

function payment(overrides = {}) {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    reference: 'PAY-100',
    customerId: '00000000-0000-4000-8000-000000000010',
    billerId: '00000000-0000-4000-8000-000000000020',
    status: PAYMENT_STATUS.COMPLETED,
    billAmount: new Money('350.00'),
    billerReference: 'EC-100',
    createdAt: new Date('2026-12-17T10:00:00Z'),
    completedAt: new Date('2026-12-17T10:00:05Z'),
    ...overrides,
  };
}

function record(overrides = {}) {
  return {
    id: '00000000-0000-4000-8000-000000000101',
    externalReference: 'PAY-100',
    amount: new Money('350.00'),
    outcome: 'Paid',
    ...overrides,
  };
}

describe('reconcileDay', () => {
  it('marks Completed payment with matching bill amount (excluding fee) and Paid record as Matched', () => {
    const plan = reconcileDay({
      payments: [payment({ billAmount: new Money('350.00') })],
      settlementRecords: [record({ amount: new Money('350.00'), outcome: 'Paid' })],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results).toEqual([
      expect.objectContaining({
        paymentId: '00000000-0000-4000-8000-000000000001',
        settlementRecordId: '00000000-0000-4000-8000-000000000101',
        resultType: RECONCILIATION_RESULT_TYPE.MATCHED,
      }),
    ]);
  });

  it('flags AmountMismatch when settlement amount differs from billAmount (e.g. includes fee)', () => {
    const plan = reconcileDay({
      payments: [payment({ billAmount: new Money('350.00') })],
      settlementRecords: [record({ amount: new Money('352.50'), outcome: 'Paid' })],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results[0].resultType).toBe(RECONCILIATION_RESULT_TYPE.AMOUNT_MISMATCH);
  });

  it('flags StatusMismatch for a Failed or Refunded payment listed as Paid without emitting any outcome action (HC-07)', () => {
    const plan = reconcileDay({
      payments: [
        payment({ id: 'p-failed', reference: 'PAY-F', status: PAYMENT_STATUS.FAILED, completedAt: null }),
        payment({ id: 'p-refunded', reference: 'PAY-R', status: PAYMENT_STATUS.REFUNDED, completedAt: null }),
      ],
      settlementRecords: [
        record({ id: 's-1', externalReference: 'PAY-F', outcome: 'Paid' }),
        record({ id: 's-2', externalReference: 'PAY-R', outcome: 'Paid' }),
      ],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results.map((item) => item.resultType)).toEqual([
      RECONCILIATION_RESULT_TYPE.STATUS_MISMATCH,
      RECONCILIATION_RESULT_TYPE.STATUS_MISMATCH,
    ]);
  });

  it('flags AmountAndStatusMismatch when both amount and status disagree on a finished payment', () => {
    const plan = reconcileDay({
      payments: [payment({ status: PAYMENT_STATUS.FAILED, billAmount: new Money('350.00'), completedAt: null })],
      settlementRecords: [record({ amount: new Money('300.00'), outcome: 'Paid' })],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results[0].resultType).toBe(RECONCILIATION_RESULT_TYPE.AMOUNT_AND_STATUS_MISMATCH);
  });

  it('flags MissingSettlementRecord for Completed payments absent from the settlement file', () => {
    const plan = reconcileDay({
      payments: [payment({ status: PAYMENT_STATUS.COMPLETED })],
      settlementRecords: [],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results).toEqual([
      expect.objectContaining({
        paymentId: '00000000-0000-4000-8000-000000000001',
        settlementRecordId: null,
        resultType: RECONCILIATION_RESULT_TYPE.MISSING_SETTLEMENT_RECORD,
      }),
    ]);
  });

  it('flags MissingLocalPayment for settlement records with no matching PayLink payment', () => {
    const plan = reconcileDay({
      payments: [],
      settlementRecords: [record({ externalReference: 'UNKNOWN-REF' })],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([]);
    expect(plan.results).toEqual([
      expect.objectContaining({
        paymentId: null,
        settlementRecordId: '00000000-0000-4000-8000-000000000101',
        resultType: RECONCILIATION_RESULT_TYPE.MISSING_LOCAL_PAYMENT,
      }),
    ]);
  });

  it('emits Confirmed outcome action for Unknown payment listed as Paid', () => {
    const plan = reconcileDay({
      payments: [payment({ status: PAYMENT_STATUS.UNKNOWN, completedAt: null })],
      settlementRecords: [record({ outcome: 'Paid', amount: new Money('350.00') })],
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([
      {
        paymentReference: 'PAY-100',
        outcome: {
          type: OUTCOME_TYPE.CONFIRMED,
          occurredAt: NOW,
        },
        source: OUTCOME_SOURCE.SETTLEMENT,
        evidenceId: '00000000-0000-4000-8000-000000000101',
      },
    ]);
    expect(plan.results[0].resultType).toBe(RECONCILIATION_RESULT_TYPE.MATCHED);
  });

  it('emits Refused outcome action for Unknown payment missing from a final settlement file', () => {
    const plan = reconcileDay({
      payments: [payment({ status: PAYMENT_STATUS.UNKNOWN, completedAt: null })],
      settlementRecords: [],
      isFinalSettlement: true,
      reportKey: 'electroco-2026-12-17',
      now: NOW,
    });

    expect(plan.outcomeActions).toEqual([
      expect.objectContaining({
        paymentReference: 'PAY-100',
        outcome: expect.objectContaining({
          type: OUTCOME_TYPE.REFUSED,
          reasonCode: 'SETTLEMENT_NOT_PAID',
          occurredAt: NOW,
        }),
        source: OUTCOME_SOURCE.SETTLEMENT,
        evidenceId: 'electroco-2026-12-17',
      }),
    ]);
    expect(plan.results[0].resultType).toBe(RECONCILIATION_RESULT_TYPE.MISSING_SETTLEMENT_RECORD);
  });
});
