# Fee calculation with Strategy

## Problem

The same inquiry flow must price electricity, mobile top-ups, internet and promotional payments. Keeping the calculation outside Payment Processing lets the team add a pricing rule without changing how a payment is held or dispatched.

## Before

The [first passing implementation](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/22d195a7501c1d69c05ff728f33222e4ebd85b8d) selected the calculation in a single function.

```js
if (strategy === 'Fixed') return new Money(values.fee);
if (strategy === 'Percentage') {
  const fee = amount.multiply(values.rate);
  const minimum = new Money(values.minimumFee);
  return new Money((fee.compare(minimum) < 0 ? minimum : fee).toString());
}
```

The [test-first commit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/9a09e76d2662c2da6d8bb42faa84b1f904efe0eb) described the boundaries and failed because the pricing module was missing.

## AI brief and response

The original exchange was not preserved verbatim. The recorded brief was to implement the existing H5 plan, preserve the fee and commission tests, and follow the feature PR workflow. The implementation in [the refactor commit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/81efc9301110ff24b30cef51679dca811187fc8b) records the response. It replaces branching with a strategy lookup, takes rule values from configuration, and keeps the selected rule's ID and version even when a promotion waives the fee.

## Review

The Phase 1 design proposed a class for each strategy. Those calculations have no instance state, so the class hierarchy and a factory would add code without improving the pricing rules. An explicit map of functions is enough. The quote must also keep the rule version because re-pricing an existing inquiry could charge the customer a different amount than they confirmed.

## Final code and verification

```js
export const feeStrategies = new Map([
  ['Fixed', ({ fee }) => new Money(fee)],
  ['Percentage', percentageFee],
  ['Tiered', tieredFee],
  ['Zero', () => new Money('0.00')],
]);
```

The admin API test verifies role checks, rejection of invalid precision, versioning and audit. A new inquiry uses the new fee immediately, and a payment from the earlier inquiry keeps its original quote.

See [the pricing strategies](../../src/modules/fees-commissions/domain/strategies/fee-strategies.js), [unit tests](../../src/modules/fees-commissions/domain/fee.spec.js), and [admin API tests](../../test/integration/admin-rules.spec.js).
