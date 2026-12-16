import { Money } from '../../../shared/money/money.js';

export function calculateFee(strategy, values, amount) {
  if (strategy === 'Fixed') return new Money(values.fee);
  if (strategy === 'Percentage') {
    const fee = amount.multiply(values.rate);
    const minimum = new Money(values.minimumFee);
    return new Money((fee.compare(minimum) < 0 ? minimum : fee).toString());
  }
  if (strategy === 'Tiered') {
    return new Money(amount.compare(new Money(values.threshold)) <= 0 ? values.atOrBelowFee : values.aboveFee);
  }
  if (strategy === 'Zero') return new Money('0.00');
  throw new Error('Unsupported fee strategy');
}

export function calculateCommission(fee, rate) {
  return new Money(fee.multiply(rate).toString());
}
