import { randomUUID } from 'node:crypto';

/**
 * Events between modules. The same event can arrive twice, so every receiver must check
 * eventId or its own unique key. Amounts in a payload are strings.
 *
 * @typedef {object} EventEnvelope
 * @property {string} eventId
 * @property {string} type one of EVENT_TYPE
 * @property {1} version
 * @property {string} occurredAt ISO time
 * @property {object} payload one of the payloads below
 */

export const EVENT_EXCHANGE = 'paylink.events';

export const EVENT_TYPE = Object.freeze({
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  RECONCILIATION_REQUESTED: 'reconciliation.requested',
  RECONCILIATION_OUTCOME_FOUND: 'reconciliation.outcome-found',
});

/**
 * @typedef {object} PaymentCompletedPayload
 * @property {string} paymentId
 * @property {string} reference
 * @property {string} customerId
 * @property {string} billerName
 * @property {string} billAmount
 * @property {string} serviceFee
 * @property {string} totalAmount
 */

/**
 * @typedef {PaymentCompletedPayload & { reasonCode: string, customerMessage: string }} PaymentFailedPayload
 */

/**
 * @typedef {object} ReconciliationRequestedPayload
 * @property {string} billerId
 * @property {string} settlementDate Cairo day, YYYY-MM-DD
 * @property {string} sourceReference the settlement file
 */

/**
 * @typedef {object} ReconciliationOutcomeFoundPayload
 * @property {string} paymentReference
 * @property {import('./data-shapes.js').BillerOutcome} outcome after JSON, occurredAt is an ISO string
 * @property {string} evidenceId the settlement record
 */

/**
 * Builds an event with its ID and time.
 * @param {string} type
 * @param {object} payload
 * @returns {EventEnvelope}
 */
export function createEvent(type, payload) {
  if (!Object.values(EVENT_TYPE).includes(type)) {
    throw new TypeError(`Unknown event type: ${type}`);
  }
  return { eventId: randomUUID(), type, version: 1, occurredAt: new Date().toISOString(), payload };
}
