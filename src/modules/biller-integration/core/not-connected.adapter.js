import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';

/** Temporary base for an adapter that is not built yet. It refuses every call, so no money can move. */
export class NotConnectedAdapter {
  async inquire() {
    throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_UNAVAILABLE', 'This biller is not connected yet.', { adapterCode: this.code });
  }

  submitPayment() {
    return this.inquire();
  }

  queryStatus() {
    return this.inquire();
  }
}
