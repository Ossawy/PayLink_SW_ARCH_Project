import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { PaymentLifeCycle } from '../domain/payment-life-cycle.js';

/**
 * The only way to change a payment's status. It locks the payment, checks the rule and
 * saves the new status with one history row, all in the caller's transaction.
 *
 * @param {string} action a PaymentLifeCycle method, such as 'complete'
 * @param {{ reason: string, reasonCode?: string, customerMessage?: string,
 *   providerErrorCode?: string, billerReference?: string }} change
 * @returns {Promise<string>} the new status
 */
export async function changePaymentStatus(payments, tx, reference, action, change) {
  const payment = await payments.lock(tx, reference);
  if (!payment) {
    throw new DomainError(ERROR_KINDS.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'This payment does not exist.');
  }
  const lifeCycle = new PaymentLifeCycle(payment.status);
  lifeCycle[action]();
  await payments.saveStatus(tx, payment, lifeCycle.status, change);
  return lifeCycle.status;
}
