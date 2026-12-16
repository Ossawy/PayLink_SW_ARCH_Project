import { ADAPTER_CODE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

// ElectroCo's error codes in PayLink's words.
const REFUSALS = {
  E17: { reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.' },
};
const OTHER_REFUSAL = { reasonCode: 'BILLER_REFUSED', customerMessage: 'The electricity company refused this payment.' };

/** BillerGateway for ElectroCo API v1. ElectroCo's field names must not leave this folder. */
export class ElectroCoAdapter {
  code = ADAPTER_CODE.ELECTROCO;

  constructor({ url, timeoutMs }) {
    this.url = url;
    this.timeoutMs = timeoutMs;
  }

  async inquire({ inputs }) {
    const answer = await this.#call(`/v1/meters/${encodeURIComponent(inputs.meterNumber)}/bill`);
    if (answer?.status === 404 && answer.body?.error_code === 'E04') {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'BILL_NOT_FOUND', 'No bill was found for this meter number.');
    }
    if (answer?.status !== 200 || !/^[1-9]\d*\.\d{2}$/.test(answer.body?.bill_amount)) {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_UNAVAILABLE', 'The electricity company is not available. Please try again later.');
    }
    return {
      accountReference: inputs.meterNumber,
      billAmount: new Money(answer.body.bill_amount),
      customerName: answer.body.holder_name,
    };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    const answer = await this.#call('/v1/payments', {
      payment_ref: paymentReference, meter_no: accountReference, amount: billAmount.toString(),
    });
    return this.#toOutcome(paymentReference, answer);
  }

  async queryStatus({ paymentReference }) {
    const answer = await this.#call(`/v1/payments/${encodeURIComponent(paymentReference)}`);
    return this.#toOutcome(paymentReference, answer);
  }

  /** Only a clear PAID or REFUSED for this payment is final. Everything else keeps the money held. */
  #toOutcome(paymentReference, answer) {
    const occurredAt = new Date();
    const payment = answer?.status === 200 && answer.body?.payment_ref === paymentReference ? answer.body : {};
    if (payment.status === 'PAID') {
      return { type: OUTCOME_TYPE.CONFIRMED, billerReference: payment.receipt_no, occurredAt };
    }
    if (payment.status === 'REFUSED') {
      const reason = REFUSALS[payment.error_code] ?? OTHER_REFUSAL;
      return { type: OUTCOME_TYPE.REFUSED, providerErrorCode: payment.error_code, ...reason, occurredAt };
    }
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
  }

  /** Returns null when there is no answer in time, no connection, or an answer that is not JSON. */
  async #call(path, body) {
    try {
      const response = await fetch(this.url + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'content-type': 'application/json' },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      return { status: response.status, body: await response.json() };
    } catch {
      return null;
    }
  }
}
