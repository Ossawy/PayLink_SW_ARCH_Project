import Decimal from 'decimal.js';

const MoneyDecimal = Decimal.clone();
const DECIMAL_STRING = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

function parseDecimal(decimalString) {
  if (typeof decimalString !== 'string' || !DECIMAL_STRING.test(decimalString)) {
    throw new TypeError('Expected a plain decimal string');
  }

  return new MoneyDecimal(decimalString);
}

export class Money {
  #amount;

  constructor(amount) {
    this.#amount = parseDecimal(amount);
    Object.freeze(this);
  }

  add(other) {
    return this.#addAmount(other.#amount);
  }

  subtract(other) {
    return this.#addAmount(other.#amount.negated());
  }

  #addAmount(otherAmount) {
    // Keep every decimal place and allow for a carry into a new integer digit.
    const integerDigits = Math.max(this.#amount.e, otherAmount.e, 0) + 1;
    const decimalPlaces = Math.max(this.#amount.decimalPlaces(), otherAmount.decimalPlaces());
    const ExactSum = MoneyDecimal.clone({ precision: integerDigits + decimalPlaces + 1 });
    const sum = new ExactSum(this.#amount).plus(otherAmount);
    return new Money(sum.toFixed());
  }

  multiply(factor) {
    const multiplier = parseDecimal(factor);
    const precision = this.#amount.precision() + multiplier.precision();
    const ExactProduct = MoneyDecimal.clone({ precision });
    const product = new ExactProduct(this.#amount).times(multiplier);
    return new Money(product.toFixed());
  }

  compare(other) {
    return this.#amount.comparedTo(other.#amount);
  }

  toString() {
    return this.#amount.toFixed(2, MoneyDecimal.ROUND_HALF_UP);
  }
}
