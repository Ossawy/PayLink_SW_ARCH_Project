import { expect, test } from '@jest/globals';
import { MAX_RETRIES, initialFailurePlan, retryFailurePlan } from './retry-policy.js';

const delaysMs = [60_000, 300_000, 900_000];
const now = new Date('2026-01-01T00:00:00.000Z');

test('an initial failure waits for the first configured delay', () => {
  expect(MAX_RETRIES).toBe(3);
  expect(initialFailurePlan({ delaysMs, now })).toEqual({
    status: 'Pending',
    retryCount: 0,
    nextRetryAt: new Date('2026-01-01T00:01:00.000Z'),
  });
});

test('each failed retry moves to the next configured delay', () => {
  expect(retryFailurePlan({ retryCount: 0, delaysMs, now })).toEqual({
    status: 'Pending',
    retryCount: 1,
    nextRetryAt: new Date('2026-01-01T00:05:00.000Z'),
  });
  expect(retryFailurePlan({ retryCount: 1, delaysMs, now })).toEqual({
    status: 'Pending',
    retryCount: 2,
    nextRetryAt: new Date('2026-01-01T00:15:00.000Z'),
  });
});

test('after the third failed retry the notification becomes Undelivered', () => {
  expect(retryFailurePlan({ retryCount: 2, delaysMs, now })).toEqual({
    status: 'Undelivered',
    retryCount: 3,
    nextRetryAt: null,
  });
});
