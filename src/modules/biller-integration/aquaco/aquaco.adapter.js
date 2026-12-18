import { XMLParser } from 'fast-xml-parser';
import { ADAPTER_CODE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

// AquaCo's error codes in PayLink's words.
const REFUSALS = {
  'AQ-ALREADY-PAID': { reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This water bill is already paid.' },
  'AQ-AMOUNT-ABOVE-BILL': { reasonCode: 'AMOUNT_ABOVE_BILL', customerMessage: 'The payment amount is higher than the water bill.' },
  'AQ-ACCOUNT-BLOCKED': { reasonCode: 'ACCOUNT_BLOCKED', customerMessage: 'The water account is blocked.' },
  'AQ-ACCOUNT-NOT-FOUND': { reasonCode: 'BILL_NOT_FOUND', customerMessage: 'No water bill was found for this account number.' },
};
const OTHER_REFUSAL = { reasonCode: 'BILLER_REFUSED', customerMessage: 'The water company refused this payment.' };
const UNAVAILABLE = 'The water company is not available. Please try again later.';

const parser = new XMLParser({ ignoreAttributes: true, trimValues: true, parseTagValue: false });
const escapeXml = (value) => String(value ?? '').replace(/[<>&'"]/g, (char) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;',
}[char]));
const requestXml = (root, fields) => `<${root}>${Object.entries(fields)
  .map(([name, value]) => `<${name}>${escapeXml(value)}</${name}>`).join('')}</${root}>`;

/** BillerGateway for AquaCo's SOAP-style XML API. XML and AquaCo fields stay in this folder. */
export class AquaCoAdapter {
  code = ADAPTER_CODE.AQUACO;

  constructor({ url, timeoutMs }) {
    this.url = url;
    this.timeoutMs = timeoutMs;
  }

  async inquire({ inputs }) {
    const body = requestXml('AquaInquiryRequest', { accountNumber: inputs.accountNumber });
    const answer = await this.#send('inquiry', body, 'AquaInquiryResponse');
    if (answer?.errorCode === 'AQ-ACCOUNT-NOT-FOUND') {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'BILL_NOT_FOUND', 'No water bill was found for this account number.');
    }
    if (answer?.status !== 'OK' || !/^[1-9]\d*\.\d{2}$/.test(answer?.billAmount ?? '')) {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_UNAVAILABLE', UNAVAILABLE);
    }
    return {
      accountReference: inputs.accountNumber,
      billAmount: new Money(answer.billAmount),
      customerName: answer.customerName,
    };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    const body = requestXml('AquaPaymentRequest', {
      paymentReference, accountNumber: accountReference, amount: billAmount.toString(),
    });
    const answer = await this.#send('payment', body, 'AquaPaymentResponse');
    return this.#toOutcome(paymentReference, answer);
  }

  async queryStatus({ paymentReference }) {
    const body = requestXml('AquaStatusRequest', { paymentReference });
    const answer = await this.#send('status', body, 'AquaStatusResponse');
    return this.#toOutcome(paymentReference, answer);
  }

  /** Only PAID or REFUSED for this payment is final. Timeouts and broken answers stay Indeterminate. */
  #toOutcome(paymentReference, answer) {
    const occurredAt = new Date();
    if (!answer || answer.paymentReference !== paymentReference) {
      return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
    }
    if (answer.status === 'PAID' && answer.receiptNumber) {
      return { type: OUTCOME_TYPE.CONFIRMED, billerReference: String(answer.receiptNumber), occurredAt };
    }
    if (answer.status === 'REFUSED') {
      const reason = REFUSALS[answer.errorCode] ?? OTHER_REFUSAL;
      return {
        type: OUTCOME_TYPE.REFUSED,
        providerErrorCode: answer.errorCode ? String(answer.errorCode) : undefined,
        ...reason,
        occurredAt,
      };
    }
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt };
  }

  async #send(action, body, root) {
    try {
      const response = await fetch(`${this.url}/soap/${action}`, {
        method: 'POST',
        headers: { 'content-type': 'application/xml; charset=utf-8' },
        body,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) return null;
      const parsed = parser.parse(await response.text());
      const answer = parsed?.[root];
      return answer && typeof answer === 'object' ? answer : null;
    } catch {
      return null;
    }
  }
}
