import { OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

export const NETCO_ADAPTER_CODE = 'NETCO';

const ZERO = new Money('0');

/**
 * NetCo daily CSV batch adapter (FR-15 optional).
 * - No live inquiry: validates the account reference and customer-chosen amount locally.
 * - submitPayment queues the payment for the daily CSV batch and returns Accepted.
 * - queryStatus returns the settled outcome once the next-morning result CSV is processed.
 */
export class NetCoAdapter {
  code = NETCO_ADAPTER_CODE;

  constructor({ batchDir = process.env.NETCO_BATCH_DIR ?? 'mocks/netco/batches' } = {}) {
    this.batchDir = batchDir;
    this.queuedPayments = new Map();
    this.settledOutcomes = new Map();
  }

  async inquire({ inputs, amount }) {
    const accountReference = (inputs?.accountNumber ?? inputs?.subscriberNumber ?? '').trim();
    if (!accountReference) {
      throw new DomainError(ERROR_KINDS.INVALID, 'MISSING_ACCOUNT_REFERENCE', 'An internet accountNumber is required.');
    }
    if (!(amount instanceof Money) || amount.compare(ZERO) <= 0) {
      throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_AMOUNT', 'NetCo payments require a positive bill amount.');
    }
    return { accountReference, billAmount: amount };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    if (!this.queuedPayments.has(paymentReference)) {
      this.queuedPayments.set(paymentReference, { paymentReference, accountReference, billAmount });
    }
    return {
      type: OUTCOME_TYPE.ACCEPTED,
      billerReference: `NETCO-BATCH-${paymentReference}`,
      occurredAt: new Date(),
    };
  }

  async queryStatus({ paymentReference }) {
    const settled = this.settledOutcomes.get(paymentReference);
    if (settled) return settled;
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt: new Date() };
  }

  getQueuedPayments() {
    return [...this.queuedPayments.values()];
  }

  clearQueuedPayments(references) {
    for (const ref of references) this.queuedPayments.delete(ref);
  }

  recordSettledOutcome(paymentReference, outcome) {
    this.settledOutcomes.set(paymentReference, outcome);
  }
}
