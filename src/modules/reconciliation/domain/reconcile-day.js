import { OUTCOME_SOURCE, OUTCOME_TYPE, PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';

export const RECONCILIATION_RESULT_TYPE = Object.freeze({
  MATCHED: 'Matched',
  AMOUNT_MISMATCH: 'AmountMismatch',
  STATUS_MISMATCH: 'StatusMismatch',
  AMOUNT_AND_STATUS_MISMATCH: 'AmountAndStatusMismatch',
  MISSING_SETTLEMENT_RECORD: 'MissingSettlementRecord',
  MISSING_LOCAL_PAYMENT: 'MissingLocalPayment',
});

const FINISHED_FAILED_STATUSES = new Set([
  PAYMENT_STATUS.FAILED,
  PAYMENT_STATUS.REFUNDED,
  PAYMENT_STATUS.REJECTED,
]);

function compareFinishedPair(payment, record) {
  const amountMatches = payment.billAmount.compare(record.amount) === 0;
  const expectedPaid = payment.status === PAYMENT_STATUS.COMPLETED;
  const recordPaid = record.outcome === 'Paid';
  const statusMatches = expectedPaid === recordPaid;

  if (amountMatches && statusMatches) {
    return {
      paymentId: payment.id,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.MATCHED,
      description: `Payment ${payment.reference} matches settlement record (${record.outcome}, ${record.amount.toString()} EGP).`,
    };
  }
  if (!amountMatches && !statusMatches) {
    return {
      paymentId: payment.id,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.AMOUNT_AND_STATUS_MISMATCH,
      description: `Payment ${payment.reference} has status ${payment.status} (${payment.billAmount.toString()} EGP) but settlement reports ${record.outcome} (${record.amount.toString()} EGP).`,
    };
  }
  if (!amountMatches) {
    return {
      paymentId: payment.id,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.AMOUNT_MISMATCH,
      description: `Payment ${payment.reference} bill amount is ${payment.billAmount.toString()} EGP but settlement reports ${record.amount.toString()} EGP.`,
    };
  }
  return {
    paymentId: payment.id,
    settlementRecordId: record.id,
    resultType: RECONCILIATION_RESULT_TYPE.STATUS_MISMATCH,
    description: `Payment ${payment.reference} is ${payment.status} locally but settlement reports ${record.outcome}.`,
  };
}

function reconcileUnknownWithRecord(payment, record, now) {
  const amountMatches = payment.billAmount.compare(record.amount) === 0;
  const isPaid = record.outcome === 'Paid';
  const action = {
    paymentReference: payment.reference,
    outcome: isPaid
      ? { type: OUTCOME_TYPE.CONFIRMED, occurredAt: now }
      : {
        type: OUTCOME_TYPE.REFUSED,
        reasonCode: 'SETTLEMENT_FAILED',
        customerMessage: 'The biller settlement file reported this payment as failed.',
        occurredAt: now,
      },
    source: OUTCOME_SOURCE.SETTLEMENT,
    evidenceId: record.id,
  };

  const result = amountMatches
    ? {
      paymentId: payment.id,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.MATCHED,
      description: `Unknown payment ${payment.reference} resolved from settlement record (${record.outcome}, ${record.amount.toString()} EGP).`,
    }
    : {
      paymentId: payment.id,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.AMOUNT_MISMATCH,
      description: `Unknown payment ${payment.reference} resolved as ${record.outcome}, but bill amount ${payment.billAmount.toString()} EGP differs from settlement ${record.amount.toString()} EGP.`,
    };

  return { action, result };
}

/**
 * Pure reconciliation domain logic. Compares PayLink payments for a biller/day against
 * imported settlement records using exact billAmount (excluding PayLink's service fee).
 *
 * - Finished payments (Completed, Failed, Refunded, Rejected) are NEVER modified; discrepancies are flagged only.
 * - Unknown payments emit authoritative outcomeActions for PaymentOutcomePort.applyOutcome.
 */
export function reconcileDay({
  payments,
  settlementRecords,
  isFinalSettlement = true,
  reportKey = 'settlement-report',
  now = new Date(),
}) {
  const results = [];
  const outcomeActions = [];
  const recordsByRef = new Map(settlementRecords.map((record) => [record.externalReference, record]));
  const matchedRecordIds = new Set();

  for (const payment of payments) {
    const record = recordsByRef.get(payment.reference) ?? null;

    if (record) {
      matchedRecordIds.add(record.id);
      if (payment.status === PAYMENT_STATUS.UNKNOWN) {
        const { action, result } = reconcileUnknownWithRecord(payment, record, now);
        outcomeActions.push(action);
        results.push(result);
      } else {
        results.push(compareFinishedPair(payment, record));
      }
      continue;
    }

    if (payment.status === PAYMENT_STATUS.UNKNOWN) {
      if (isFinalSettlement) {
        outcomeActions.push({
          paymentReference: payment.reference,
          outcome: {
            type: OUTCOME_TYPE.REFUSED,
            reasonCode: 'SETTLEMENT_NOT_PAID',
            customerMessage: 'The payment was not confirmed in the biller settlement file.',
            occurredAt: now,
          },
          source: OUTCOME_SOURCE.SETTLEMENT,
          evidenceId: reportKey,
        });
      }
      results.push({
        paymentId: payment.id,
        settlementRecordId: null,
        resultType: RECONCILIATION_RESULT_TYPE.MISSING_SETTLEMENT_RECORD,
        description: isFinalSettlement
          ? `Unknown payment ${payment.reference} absent from final settlement file; marked for failure and refund.`
          : `Unknown payment ${payment.reference} absent from interim settlement file.`,
      });
    } else if (!FINISHED_FAILED_STATUSES.has(payment.status)) {
      results.push({
        paymentId: payment.id,
        settlementRecordId: null,
        resultType: RECONCILIATION_RESULT_TYPE.MISSING_SETTLEMENT_RECORD,
        description: `Payment ${payment.reference} (${payment.status}) is missing from the biller settlement file.`,
      });
    }
  }

  for (const record of settlementRecords) {
    if (matchedRecordIds.has(record.id)) continue;
    results.push({
      paymentId: null,
      settlementRecordId: record.id,
      resultType: RECONCILIATION_RESULT_TYPE.MISSING_LOCAL_PAYMENT,
      description: `Settlement record ${record.externalReference} (${record.outcome}, ${record.amount.toString()} EGP) has no matching local payment.`,
    });
  }

  return { results, outcomeActions };
}
