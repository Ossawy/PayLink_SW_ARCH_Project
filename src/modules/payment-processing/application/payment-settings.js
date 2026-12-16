const {
  PAYMENT_REQUERY_MINUTES = '1,5,15', PAYMENT_RESULT_DEADLINE_SECONDS = '120', PAYMENT_JOBS_SECONDS = '5',
} = process.env;

export const PAYMENT_SETTINGS = Object.freeze({
  /** BR-10: when to ask the biller again, counted from the moment the payment became Unknown. */
  requeryDelaysInMinutes: PAYMENT_REQUERY_MINUTES.split(',').map(Number),
  /** How long a payment may wait for its next step, such as a TopUpNet callback. Longer than the biller timeout. */
  resultDeadlineMs: Number(PAYMENT_RESULT_DEADLINE_SECONDS) * 1000,
  jobsIntervalMs: Number(PAYMENT_JOBS_SECONDS) * 1000,
});
