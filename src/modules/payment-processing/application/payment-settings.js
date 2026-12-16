const { PAYMENT_REQUERY_MINUTES = '1,5,15' } = process.env;

export const PAYMENT_SETTINGS = Object.freeze({
  /** BR-10: when to ask the biller again, counted from the moment the payment became Unknown. */
  requeryDelaysInMinutes: PAYMENT_REQUERY_MINUTES.split(',').map(Number),
});
