# Payment checks with Chain of Responsibility

## Problem

Payment validation checks account status, single-payment limits, daily limits and velocity. A refusal needs a predictable customer-facing reason before Payment Processing places a hold.

## Before

The [first passing implementation](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/9aedd4179ca939b6d2aa2136b819c0af53351e92) used ordered branches. A [test-first commit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/0604c9147fc7cdfd781d7aa81e49a60a9a1c872d) established the limit and velocity boundaries.

```js
if (account.blocked) return { reasonCode: 'ACCOUNT_BLOCKED', message: 'The account is blocked for payments.' };
if (amount.compare(limits.minimum) < 0 || amount.compare(limits.maximum) > 0) {
  return { reasonCode: 'SINGLE_PAYMENT_LIMIT', message: 'The amount is outside the single payment limits.' };
}
```

## AI brief and response

The original exchange was not preserved verbatim. The H6 roadmap records the brief to write boundary tests first, implement the refusal decisions, then refactor them into an ordered chain. The [refactor commit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/e95ffa204883e1587ab65bee81bada9e2f801f1d) records the response. It moves predicates and their refusal data into an ordered list. Accounts owns the block, and Payment Processing supplies the activity totals.

## Review

A class and linked successor for every predicate would add objects to a chain that only evaluates synchronous checks. The ordered list keeps precedence visible. The initial integration also tied the temporary block to the selected refusal reason. That let the sixth attempt escape the block when the daily limit refused it first. [The correction](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/048fbee) preserves the first refusal, evaluates velocity for the account separately and saves the block with the payment rejection in the same transaction.

## Final code and verification

```js
export function firstRefusal(input) {
  const rule = rules.find(([rejects]) => rejects(input));
  return rule ? { reasonCode: rule[1], message: rule[2] } : null;
}
```

The admin API test checks role restrictions, invalid limits, versioning and audit. It verifies that the next payment uses the new daily limit with the same running API and leaves the wallet unchanged when refused.

See [the rule chain](../../src/modules/fraud-checks/domain/rules.js), [the fraud service](../../src/modules/fraud-checks/fraud.service.js), and [admin API tests](../../test/integration/admin-rules.spec.js).
