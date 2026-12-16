import { DomainError, ERROR_KINDS } from '../../../../shared/errors/domain-error.js';

/**
 * State pattern: one class for each payment status.
 * Each class has only the actions that its status allows. An action returns the next state.
 * Every other action comes from this base class, which refuses it.
 */
class PaymentState {
  holdFunds() { this.refuse('holdFunds'); }
  reject() { this.refuse('reject'); }
  sendToBiller() { this.refuse('sendToBiller'); }
  complete() { this.refuse('complete'); }
  fail() { this.refuse('fail'); }
  markUnknown() { this.refuse('markUnknown'); }
  refund() { this.refuse('refund'); }

  refuse(action) {
    throw new DomainError(ERROR_KINDS.CONFLICT, 'INVALID_PAYMENT_TRANSITION', `A ${this.status} payment cannot do: ${action}.`);
  }
}

class Initiated extends PaymentState {
  status = 'Initiated';
  holdFunds() { return new FundsHeld(); }
  reject() { return new Rejected(); }
}

class FundsHeld extends PaymentState {
  status = 'FundsHeld';
  sendToBiller() { return new SentToBiller(); }
}

class SentToBiller extends PaymentState {
  status = 'SentToBiller';
  complete() { return new Completed(); }
  fail() { return new Failed(); }
  markUnknown() { return new Unknown(); }
}

// The biller did not answer clearly. The money stays held until we know the result.
class Unknown extends PaymentState {
  status = 'Unknown';
  complete() { return new Completed(); }
  fail() { return new Failed(); }
}

class Failed extends PaymentState {
  status = 'Failed';
  refund() { return new Refunded(); }
}

// Final states: they allow nothing.
class Completed extends PaymentState { status = 'Completed'; }
class Rejected extends PaymentState { status = 'Rejected'; }
class Refunded extends PaymentState { status = 'Refunded'; }

const STATES = { Initiated, FundsHeld, SentToBiller, Unknown, Failed, Completed, Rejected, Refunded };

/** Builds the state object for a status that was read from the database. */
export function stateFor(status) {
  if (!Object.hasOwn(STATES, status)) {
    throw new TypeError(`Unknown payment status: ${status}`);
  }
  return new STATES[status]();
}
