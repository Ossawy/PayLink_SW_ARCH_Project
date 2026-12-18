import { ADAPTER_CODE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

const REFUSALS = {
  'TN-BLOCKED': { reasonCode: 'TOPUP_REFUSED', customerMessage: 'The mobile operator refused this top-up.' },
  'TN-INVALID-NUMBER': { reasonCode: 'INVALID_PHONE_NUMBER', customerMessage: 'This phone number is not valid for top-up.' },
  'TN-DELIVERY-FAILED': { reasonCode: 'TOPUP_FAILED', customerMessage: 'The mobile top-up could not be delivered.' },
};
const OTHER_REFUSAL = { reasonCode: 'BILLER_REFUSED', customerMessage: 'TopUpNet refused this top-up.' };
const ZERO = new Money('0');

/** BillerGateway for TopUpNet. "Accepted" is never success; the result arrives by callback or status. */
export class TopUpNetAdapter {
  code = ADAPTER_CODE.TOPUPNET;

  constructor({ url, timeoutMs }) {
    this.url = url;
    this.timeoutMs = timeoutMs;
  }

  async inquire({ inputs, amount }) {
    if (!(amount instanceof Money) || amount.compare(ZERO) <= 0) {
      throw new DomainError(ERROR_KINDS.INVALID, 'AMOUNT_REQUIRED', 'Choose a positive top-up amount.');
    }
    return { accountReference: inputs.phoneNumber, billAmount: amount };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    const answer = await this.#call('/v1/payments', {
      method: 'POST',
      body: {
        payment_reference: paymentReference,
        phone_number: accountReference,
        amount: billAmount.toString(),
      },
    });
    return this.#toOutcome(paymentReference, answer);
  }

  async queryStatus({ paymentReference }) {
    const answer = await this.#call(`/v1/payments/${encodeURIComponent(paymentReference)}`);
    return this.#toOutcome(paymentReference, answer);
  }

  #toOutcome(paymentReference, answer) {
    const occurredAt = new Date();
    if (!answer || answer.payment_ref !== paymentReference) {
      return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
    }
    if (answer.status === 'ACCEPTED') {
      return { type: OUTCOME_TYPE.ACCEPTED, billerReference: answer.provider_ref, occurredAt };
    }
    if (answer.status === 'SUCCEEDED' && answer.provider_ref) {
      return { type: OUTCOME_TYPE.CONFIRMED, billerReference: answer.provider_ref, occurredAt };
    }
    if (answer.status === 'REFUSED' || answer.status === 'FAILED') {
      const fallback = answer.status === 'FAILED' ? REFUSALS['TN-DELIVERY-FAILED'] : OTHER_REFUSAL;
      const reason = REFUSALS[answer.error_code] ?? fallback;
      return {
        type: OUTCOME_TYPE.REFUSED,
        ...(answer.error_code ? { providerErrorCode: answer.error_code } : {}),
        ...reason,
        occurredAt,
      };
    }
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
  }

  async #call(path, { method = 'GET', body } = {}) {
    try {
      const response = await fetch(this.url + path, {
        method,
        headers: body ? { 'content-type': 'application/json' } : undefined,
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (response.status === 404) return null;
      return await response.json();
    } catch {
      return null;
    }
  }
}
