import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';

/**
 * Finds the adapter for a biller. The code comes from billers.adapter_code in the database,
 * so Payments never mentions a biller by name.
 */
export class BillerGatewayFactory {
  constructor(adapters) {
    this.adapters = new Map(adapters.map((adapter) => [adapter.code, adapter]));
  }

  /**
   * @param {string} adapterCode
   * @returns {import('../../../shared/contracts/ports.js').BillerGateway}
   */
  get(adapterCode) {
    const adapter = this.adapters.get(adapterCode);
    if (!adapter) {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_NOT_SUPPORTED', 'PayLink cannot reach this biller yet.', { adapterCode });
    }
    return adapter;
  }
}
