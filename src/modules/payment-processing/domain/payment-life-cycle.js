import { stateFor } from './states/payment-states.js';

/** Moves a payment from one status to the next. The current state decides what is allowed. */
export class PaymentLifeCycle {
  constructor(status = 'Initiated') {
    this.state = stateFor(status);
  }

  get status() {
    return this.state.status;
  }

  holdFunds() { this.state = this.state.holdFunds(); }
  reject() { this.state = this.state.reject(); }
  sendToBiller() { this.state = this.state.sendToBiller(); }
  complete() { this.state = this.state.complete(); }
  fail() { this.state = this.state.fail(); }
  markUnknown() { this.state = this.state.markUnknown(); }
  refund() { this.state = this.state.refund(); }
}
