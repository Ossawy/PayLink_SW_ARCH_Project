import { Money } from '../../../../shared/money/money.js';

function percentageFee({ rate, minimumFee }, amount) {
  const fee = amount.multiply(rate);
  const minimum = new Money(minimumFee);
  return new Money((fee.compare(minimum) < 0 ? minimum : fee).toString());
}

function tieredFee({ threshold, atOrBelowFee, aboveFee }, amount) {
  return new Money(amount.compare(new Money(threshold)) <= 0 ? atOrBelowFee : aboveFee);
}

export const feeStrategies = new Map([
  ['Fixed', ({ fee }) => new Money(fee)],
  ['Percentage', percentageFee],
  ['Tiered', tieredFee],
  ['Zero', () => new Money('0.00')],
]);
