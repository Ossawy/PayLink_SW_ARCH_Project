import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';

/** Moves a payment from one status to the next. Only the nine transitions in the brief are allowed. */
export class PaymentLifeCycle {
  constructor(status = PAYMENT_STATUS.INITIATED) {
    if (!Object.values(PAYMENT_STATUS).includes(status)) {
      throw new TypeError(`Unknown payment status: ${status}`);
    }
    this.status = status;
  }

  holdFunds() {
    if (this.status !== PAYMENT_STATUS.INITIATED) this.refuse('holdFunds');
    this.status = PAYMENT_STATUS.FUNDS_HELD;
  }

  reject() {
    if (this.status !== PAYMENT_STATUS.INITIATED) this.refuse('reject');
    this.status = PAYMENT_STATUS.REJECTED;
  }

  sendToBiller() {
    if (this.status !== PAYMENT_STATUS.FUNDS_HELD) this.refuse('sendToBiller');
    this.status = PAYMENT_STATUS.SENT_TO_BILLER;
  }

  complete() {
    if (this.status !== PAYMENT_STATUS.SENT_TO_BILLER && this.status !== PAYMENT_STATUS.UNKNOWN) this.refuse('complete');
    this.status = PAYMENT_STATUS.COMPLETED;
  }

  fail() {
    if (this.status !== PAYMENT_STATUS.SENT_TO_BILLER && this.status !== PAYMENT_STATUS.UNKNOWN) this.refuse('fail');
    this.status = PAYMENT_STATUS.FAILED;
  }

  markUnknown() {
    if (this.status !== PAYMENT_STATUS.SENT_TO_BILLER) this.refuse('markUnknown');
    this.status = PAYMENT_STATUS.UNKNOWN;
  }

  refund() {
    if (this.status !== PAYMENT_STATUS.FAILED) this.refuse('refund');
    this.status = PAYMENT_STATUS.REFUNDED;
  }

  refuse(action) {
    throw new DomainError(ERROR_KINDS.CONFLICT, 'INVALID_PAYMENT_TRANSITION', `A ${this.status} payment cannot do: ${action}.`);
  }
}
