import { expect, test } from '@jest/globals';
import { Money } from '../../../shared/money/money.js';
import { calculateFee, calculateCommission } from './fee.js';

test.each([
  ['Fixed', { fee: '2.50' }, '350.00', '2.50'],
  ['Percentage', { rate: '0.015', minimumFee: '1.00' }, '50.00', '1.00'],
  ['Percentage', { rate: '0.015', minimumFee: '1.00' }, '100.00', '1.50'],
  ['Tiered', { threshold: '200.00', atOrBelowFee: '2.00', aboveFee: '4.00' }, '200.00', '2.00'],
  ['Tiered', { threshold: '200.00', atOrBelowFee: '2.00', aboveFee: '4.00' }, '200.01', '4.00'],
  ['Zero', {}, '350.00', '0.00'],
])('%s prices a %s rule for %s EGP', (strategy, values, amount, expected) => {
  expect(calculateFee(strategy, values, new Money(amount)).toString()).toBe(expected);
});

test.each([['2.50', '1.00'], ['0.00', '0.00']])('commissions a fee of %s at 40%%', (fee, expected) => {
  expect(calculateCommission(new Money(fee), '0.40').toString()).toBe(expected);
});
