import { expect, test } from '@jest/globals';
import { Money } from './money.js';

test('adds decimal amounts exactly and leaves both inputs unchanged', () => {
  const first = new Money('0.10');
  const second = new Money('0.20');

  const sum = first.add(second);

  expect(sum).toBeInstanceOf(Money);
  expect(sum.toString()).toBe('0.30');
  expect(first.toString()).toBe('0.10');
  expect(second.toString()).toBe('0.20');
  expect(first.add(new Money('0'))).not.toBe(first);
});

test('subtracts a fee without changing the original total', () => {
  const total = new Money('352.50');

  expect(total.subtract(new Money('2.50')).toString()).toBe('350.00');
  expect(total.toString()).toBe('352.50');
});

test.each([
  ['2.50', '0.40', '1.00'],
  ['2.01', '0.50', '1.01'],
  ['-2.01', '0.50', '-1.01'],
])('multiplies %s by %s and formats as %s', (amount, factor, formatted) => {
  expect(new Money(amount).multiply(factor).toString()).toBe(formatted);
});

test.each([
  ['2.49', -1],
  ['2.5', 0],
  ['2.51', 1],
  ['2.501', 1],
])('compares %s with 2.50 and returns %i', (amount, ordering) => {
  expect(new Money(amount).compare(new Money('2.50'))).toBe(ordering);
});

test('keeps sub-cent precision through calculations', () => {
  const halfCent = new Money('0.005');

  expect(halfCent.add(halfCent).toString()).toBe('0.01');
});

test('keeps cents when the result exceeds decimal.js default precision', () => {
  const amount = new Money('123456789012345678901.01');

  expect(amount.add(new Money('0.02')).toString()).toBe('123456789012345678901.03');
  expect(amount.multiply('2').toString()).toBe('246913578024691357802.02');
});

test('round-trips a stored amount as a two-place string', () => {
  expect(new Money('350.00').toString()).toBe('350.00');
});

test.each([3.5, '', ' ', '1.2.3', '350\n', '1e2', '0xff', 'Infinity', 'NaN', NaN, Infinity, null])(
  'rejects invalid amount %p',
  (amount) => {
    expect(() => new Money(amount)).toThrow(TypeError);
  },
);

test.each([0.4, 'NaN'])('rejects invalid multiplier %p', (factor) => {
  expect(() => new Money('2.50').multiply(factor)).toThrow(TypeError);
});

test('requires Money operands for addition, subtraction and comparison', () => {
  const amount = new Money('2.50');

  expect(() => amount.add('1.00')).toThrow(TypeError);
  expect(() => amount.subtract('1.00')).toThrow(TypeError);
  expect(() => amount.compare('1.00')).toThrow(TypeError);
});
