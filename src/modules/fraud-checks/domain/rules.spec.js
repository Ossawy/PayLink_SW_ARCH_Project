import { expect, test } from '@jest/globals';
import { Money } from '../../../shared/money/money.js';
import { firstRefusal } from './rules.js';

test.each([
  ['4.99','0','5000',0,false,'SINGLE_PAYMENT_LIMIT'],
  ['5','4995','5000',5,false,null],
  ['5','4995.01','5000',1,false,'DAILY_LIMIT'],
  ['10000','20000','30000',5,false,null],
  ['10000.01','0','30000',1,false,'SINGLE_PAYMENT_LIMIT'],
  ['100','0','5000',6,false,'VELOCITY_LIMIT'],
  ['100','0','5000',1,true,'ACCOUNT_BLOCKED'],
])('applies limits to amount %s, prior total %s and maximum %s', (amount, paidToday, daily, attempts, blocked, code) => {
  const refusal = firstRefusal({
    account: { blocked }, amount: new Money(amount), paidToday: new Money(paidToday),
    attemptsLast60s: attempts, maximumAttempts: 5,
    limits: { minimum: new Money('5'), maximum: new Money('10000'), daily: new Money(daily) },
  });
  expect(refusal?.reasonCode ?? null).toBe(code);
});
