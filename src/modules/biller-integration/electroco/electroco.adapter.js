import { ADAPTER_CODE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { v1 } from './v1.js';
import { createV2 } from './v2.js';

// ElectroCo's error codes in PayLink's words.
const REFUSALS = {
  E17: { reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.' },
};
const OTHER_REFUSAL = { reasonCode: 'BILLER_REFUSED', customerMessage: 'The electricity company refused this payment.' };

const NOT_SENT = { reasonCode: 'AMOUNT_NOT_SUPPORTED', customerMessage: 'The electricity company cannot accept this amount.' };

const VERSIONS = { v1: () => v1, v2: createV2 };
const LOCAL_SIGNING_KEY = 'local-electroco-signing-key'; // the mock uses the same one

/** BillerGateway for ElectroCo. v1.js and v2.js know the field names, which must not leave this folder. */
export class ElectroCoAdapter {
  code = ADAPTER_CODE.ELECTROCO;

  constructor({ url, timeoutMs, version = 'v2', signingKey = LOCAL_SIGNING_KEY }) {
    if (!VERSIONS[version]) throw new Error(`Unknown ElectroCo version: ${version}`);
    this.url = url;
    this.timeoutMs = timeoutMs;
    this.api = VERSIONS[version]({ signingKey });
  }

  async inquire({ inputs }) {
    const answer = await this.#call(this.api.billPath(inputs.meterNumber));
    if (answer?.status === 404 && this.api.readPayment(answer.body).errorCode === 'E04') {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'BILL_NOT_FOUND', 'No bill was found for this meter number.');
    }
    try {
      if (answer?.status !== 200) throw new Error('No bill');
      return { accountReference: inputs.meterNumber, ...this.api.readBill(answer.body) };
    } catch {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_UNAVAILABLE', 'The electricity company is not available. Please try again later.');
    }
  }

  async submitPayment(payment) {
    let body;
    try {
      body = this.api.paymentBody(payment);
    } catch {
      // Nothing was sent, so this is a clear refusal and the money goes back.
      return { type: OUTCOME_TYPE.REFUSED, ...NOT_SENT, occurredAt: new Date() };
    }
    const answer = await this.#call(this.api.paymentsPath, body);
    return this.#toOutcome(payment.paymentReference, answer);
  }

  async queryStatus({ paymentReference }) {
    const answer = await this.#call(`${this.api.paymentsPath}/${encodeURIComponent(paymentReference)}`);
    return this.#toOutcome(paymentReference, answer);
  }

  /** Only a clear PAID or REFUSED for this payment is final. Everything else keeps the money held. */
  #toOutcome(paymentReference, answer) {
    const occurredAt = new Date();
    const payment = this.api.readPayment(answer?.body);
    const isAnswer = answer?.status === 200 && payment.reference === paymentReference;
    if (isAnswer && payment.paid) {
      return { type: OUTCOME_TYPE.CONFIRMED, billerReference: payment.receipt, occurredAt };
    }
    if (isAnswer && payment.refused) {
      const reason = REFUSALS[payment.errorCode] ?? OTHER_REFUSAL;
      return { type: OUTCOME_TYPE.REFUSED, providerErrorCode: payment.errorCode, ...reason, occurredAt };
    }
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
  }

  /** Returns null when there is no answer in time, no connection, or an answer that is not JSON. */
  async #call(path, body) {
    const method = body ? 'POST' : 'GET';
    const text = body && JSON.stringify(body);
    try {
      const response = await fetch(this.url + path, {
        method,
        headers: { 'content-type': 'application/json', ...this.api.headers(method, path, text ?? '') },
        body: text,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      return { status: response.status, body: await response.json() };
    } catch {
      return null;
    }
  }
}
