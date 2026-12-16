/**
 * Data shapes that more than one module uses.
 *
 * Money rule: modules pass Money objects to each other. HTTP bodies, events and the
 * database use strings with two decimals, such as "352.50". Never use JavaScript numbers.
 *
 * @typedef {import('../money/money.js').Money} Money
 */

export const PAYMENT_STATUS = Object.freeze({
  INITIATED: 'Initiated',
  FUNDS_HELD: 'FundsHeld',
  SENT_TO_BILLER: 'SentToBiller',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  UNKNOWN: 'Unknown',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
});

/** What a biller's answer means. These values match the CHECK constraints in the database. */
export const OUTCOME_TYPE = Object.freeze({
  CONFIRMED: 'Confirmed', // paid
  REFUSED: 'Refused', // definitely not paid
  ACCEPTED: 'Accepted', // received, the result comes later. This is not success
  INDETERMINATE: 'Indeterminate', // timeout or unclear answer. Keep the money held
});

/** Who reported an outcome to PaymentOutcomePort. */
export const OUTCOME_SOURCE = Object.freeze({
  STATUS_QUERY: 'StatusQuery',
  CALLBACK: 'Callback',
  SETTLEMENT: 'Settlement',
});

/** Must match billers.adapter_code in the database. */
export const ADAPTER_CODE = Object.freeze({
  ELECTROCO: 'ELECTROCO',
  AQUACO: 'AQUACO',
  TOPUPNET: 'TOPUPNET',
});

/**
 * @typedef {object} BillDetails What an adapter returns from an inquiry.
 * @property {string} accountReference meter, account or phone number
 * @property {Money} billAmount without PayLink's service fee
 * @property {string} [customerName]
 * @property {string} [billerInquiryReference]
 */

/**
 * @typedef {object} BillerOutcome What an adapter returns after a payment or a status query.
 * @property {'Confirmed'|'Refused'|'Accepted'|'Indeterminate'} type
 * @property {string} [billerReference]
 * @property {string} [providerErrorCode] the biller's own code, for support only
 * @property {string} [reasonCode] PayLink's code for the same reason
 * @property {string} [customerMessage] clear text for the customer
 * @property {Date} occurredAt
 */

/**
 * @typedef {object} ApiError The body of every error response.
 * @property {string} code
 * @property {string} message
 * @property {object} [details]
 * @property {string} requestId
 */

/**
 * @typedef {object} CreateInquiryDto Body of POST /inquiries.
 * @property {string} serviceId
 * @property {Object<string, string>} inputs the service's required fields, such as { meterNumber }
 * @property {string} [amount] only for mobile top-up, because it has no bill
 */

/**
 * @typedef {object} InquiryDto
 * @property {string} inquiryId
 * @property {string} billAmount
 * @property {string} serviceFee
 * @property {string} totalAmount
 * @property {string} [customerName]
 * @property {string} [expiresAt]
 */

/**
 * @typedef {object} CreatePaymentDto Body of POST /payments. The Idempotency-Key header is required.
 * @property {string} inquiryId
 */

/**
 * @typedef {object} PaymentDto
 * @property {string} reference
 * @property {string} status one of PAYMENT_STATUS
 * @property {string} customerId
 * @property {string|null} agentId the agent who paid for the customer
 * @property {string} billAmount
 * @property {string} serviceFee
 * @property {string} totalAmount
 * @property {string|null} reason why it was rejected or failed
 * @property {string} createdAt
 * @property {string|null} completedAt
 */
