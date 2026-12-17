import { Money } from '../../../shared/money/money.js';

/** ElectroCo API v1: snake_case names, amounts in EGP, no signature. */
export const v1 = {
  billPath: (meterNumber) => `/v1/meters/${encodeURIComponent(meterNumber)}/bill`,
  paymentsPath: '/v1/payments',
  headers: () => ({}),

  paymentBody: ({ paymentReference, accountReference, billAmount }) => ({
    payment_ref: paymentReference, meter_no: accountReference, amount: billAmount.toString(),
  }),

  readBill(body) {
    if (!/^[1-9]\d*\.\d{2}$/.test(body?.bill_amount)) throw new TypeError('Expected an amount in EGP');
    return { billAmount: new Money(body.bill_amount), customerName: body.holder_name };
  },

  readPayment: (body) => ({
    reference: body?.payment_ref, paid: body?.status === 'PAID', refused: body?.status === 'REFUSED',
    receipt: body?.receipt_no, errorCode: body?.error_code,
  }),
};
