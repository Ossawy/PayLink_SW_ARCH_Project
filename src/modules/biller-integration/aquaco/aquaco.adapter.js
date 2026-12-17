import { ADAPTER_CODE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

function tag(xml, name) {
  const match = new RegExp(`<${name}>([^<]*)</${name}>`).exec(xml);
  return match?.[1]?.trim();
}

/** Simple first AquaCo adapter. Replaced by the final XML parser in the next commit. */
export class AquaCoAdapter {
  code = ADAPTER_CODE.AQUACO;

  constructor({ url, timeoutMs }) {
    this.url = url;
    this.timeoutMs = timeoutMs;
  }

  async inquire({ inputs }) {
    const xml = await this.#call('inquiry', `<AquaInquiryRequest><accountNumber>${inputs.accountNumber}</accountNumber></AquaInquiryRequest>`);
    if (tag(xml, 'status') !== 'OK' || !/^[1-9]\d*\.\d{2}$/.test(tag(xml, 'billAmount') ?? '')) {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_UNAVAILABLE', 'The water company is not available. Please try again later.');
    }
    return {
      accountReference: inputs.accountNumber,
      billAmount: new Money(tag(xml, 'billAmount')),
      customerName: tag(xml, 'customerName'),
    };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    const xml = await this.#call('payment', `<AquaPaymentRequest><paymentReference>${paymentReference}</paymentReference><accountNumber>${accountReference}</accountNumber><amount>${billAmount.toString()}</amount></AquaPaymentRequest>`);
    return this.#toOutcome(xml);
  }

  async queryStatus({ paymentReference }) {
    const xml = await this.#call('status', `<AquaStatusRequest><paymentReference>${paymentReference}</paymentReference></AquaStatusRequest>`);
    return this.#toOutcome(xml);
  }

  #toOutcome(xml) {
    const occurredAt = new Date();
    if (tag(xml, 'status') === 'PAID') {
      return { type: OUTCOME_TYPE.CONFIRMED, billerReference: tag(xml, 'receiptNumber'), occurredAt };
    }
    if (tag(xml, 'status') === 'REFUSED') {
      return { type: OUTCOME_TYPE.REFUSED, providerErrorCode: tag(xml, 'errorCode'), occurredAt };
    }
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
  }

  async #call(action, body) {
    const response = await fetch(`${this.url}/soap/${action}`, {
      method: 'POST',
      headers: { 'content-type': 'application/xml' },
      body,
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    return response.text();
  }
}
