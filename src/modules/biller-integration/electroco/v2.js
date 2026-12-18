import { createHmac } from 'node:crypto';
import { Money } from '../../../shared/money/money.js';

/** JavaScript counts exactly only up to Number.MAX_SAFE_INTEGER, so a larger amount is refused. */
export function toPiasters(money) {
  const piasters = money.multiply('100');
  const whole = Number.parseInt(piasters.toString(), 10);
  if (new Money(String(whole)).compare(piasters) !== 0) throw new TypeError('An EGP amount can have only 2 decimals');
  if (!Number.isSafeInteger(whole) || whole <= 0) throw new TypeError('The amount is too large, or not above zero');
  return whole;
}

export function fromPiasters(piasters) {
  if (!Number.isSafeInteger(piasters) || piasters <= 0) throw new TypeError('Expected a whole number of piasters');
  return new Money(String(piasters)).multiply('0.01');
}

/**
 * ElectroCo API v2: new names, amounts in piasters, and a signature on every request.
 * The brief does not give the names or the signing method. README.md in this folder lists what we chose.
 */
export const createV2 = ({ signingKey }) => ({
  billPath: (meterNumber) => `/v2/meters/${encodeURIComponent(meterNumber)}/bill`,
  paymentsPath: '/v2/payments',

  headers(method, path, body, now = new Date()) {
    const timestamp = String(Math.floor(now.getTime() / 1000));
    const signature = createHmac('sha256', signingKey).update([timestamp, method, path, body].join('\n')).digest('hex');
    return { 'x-timestamp': timestamp, 'x-signature': signature };
  },

  paymentBody: ({ paymentReference, accountReference, billAmount }) => ({
    externalId: paymentReference, meterNumber: accountReference, amountPiasters: toPiasters(billAmount),
  }),

  readBill: (body) => ({ billAmount: fromPiasters(body?.amountPiasters), customerName: body.customerName }),

  readPayment: (body) => ({
    reference: body?.externalId, paid: body?.state === 'SUCCESS', refused: body?.state === 'DECLINED',
    receipt: body?.receiptNumber, errorCode: body?.errorCode,
  }),
});
