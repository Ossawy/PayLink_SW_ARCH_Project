import { Money } from '../../../shared/money/money.js';
import { feeStrategies } from './strategies/fee-strategies.js';

export function calculateFee(strategy, values, amount) {
  const price = feeStrategies.get(strategy);
  if (!price) throw new Error('Unsupported fee strategy');
  return price(values, amount);
}

export function calculateCommission(fee, rate) {
  return new Money(fee.multiply(rate).toString());
}
