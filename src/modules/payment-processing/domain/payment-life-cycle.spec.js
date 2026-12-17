import { expect, test } from '@jest/globals';
import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { PaymentLifeCycle } from './payment-life-cycle.js';

// The nine transitions from the brief: [from, action, to]
const ALLOWED = [
  ['Initiated', 'holdFunds', 'FundsHeld'],
  ['Initiated', 'reject', 'Rejected'],
  ['FundsHeld', 'sendToBiller', 'SentToBiller'],
  ['SentToBiller', 'complete', 'Completed'],
  ['SentToBiller', 'fail', 'Failed'],
  ['SentToBiller', 'markUnknown', 'Unknown'],
  ['Unknown', 'complete', 'Completed'],
  ['Unknown', 'fail', 'Failed'],
  ['Failed', 'refund', 'Refunded'],
];
const ACTIONS = ['holdFunds', 'reject', 'sendToBiller', 'complete', 'fail', 'markUnknown', 'refund'];

const isAllowed = (status, action) => ALLOWED.some(([from, name]) => from === status && name === action);
const FORBIDDEN = Object.values(PAYMENT_STATUS).flatMap((status) => (
  ACTIONS.filter((action) => !isAllowed(status, action)).map((action) => [status, action])
));

test('a new payment is Initiated', () => {
  expect(new PaymentLifeCycle().status).toBe('Initiated');
});

test.each(ALLOWED)('%s: %s leads to %s', (from, action, to) => {
  const payment = new PaymentLifeCycle(from);

  payment[action]();

  expect(payment.status).toBe(to);
});

test('every other pair is tested as forbidden', () => {
  expect(FORBIDDEN).toHaveLength(8 * 7 - 9);
});

test.each(FORBIDDEN)('%s: %s is refused and the status stays the same', (from, action) => {
  const payment = new PaymentLifeCycle(from);

  expect(() => payment[action]()).toThrow(expect.objectContaining({ code: 'INVALID_PAYMENT_TRANSITION' }));
  expect(payment.status).toBe(from);
});

test('an unknown status is refused', () => {
  expect(() => new PaymentLifeCycle('Paid')).toThrow(TypeError);
});
