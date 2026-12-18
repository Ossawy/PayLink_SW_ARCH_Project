# State: the life of a payment

## The problem

A payment has 8 statuses, but only 9 changes between them are allowed (FR-11). For example, an `Unknown` payment can become `Completed` or `Failed`, but a `Completed` payment can never change. A wrong change can cost real money, such as refunding a bill that was paid.

```mermaid
stateDiagram-v2
  [*] --> Initiated
  Initiated --> FundsHeld
  Initiated --> Rejected
  FundsHeld --> SentToBiller
  SentToBiller --> Completed
  SentToBiller --> Failed
  SentToBiller --> Unknown
  Unknown --> Completed
  Unknown --> Failed
  Failed --> Refunded
```

We wrote the tests first, in commit [`b47344f`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b47344f). They check the 9 allowed changes and all 47 forbidden ones.

## Before: simple conditions

Commit [`4fba421`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/4fba421). Every action checks the status:

```js
complete() {
  if (this.status !== PAYMENT_STATUS.SENT_TO_BILLER && this.status !== PAYMENT_STATUS.UNKNOWN) this.refuse('complete');
  this.status = PAYMENT_STATUS.COMPLETED;
}

markUnknown() {
  if (this.status !== PAYMENT_STATUS.SENT_TO_BILLER) this.refuse('markUnknown');
  this.status = PAYMENT_STATUS.UNKNOWN;
}
```

It passes all the tests. But to answer "what can an `Unknown` payment do?", we must read all seven actions. If someone forgets one check, the wrong change is allowed.

## After: one class for each status

Commit [`b5ae9e4`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b5ae9e4). The tests did not change.

From `src/modules/payment-processing/domain/states/payment-states.js`:

```js
class SentToBiller extends PaymentState {
  status = 'SentToBiller';
  complete() { return new Completed(); }
  fail() { return new Failed(); }
  markUnknown() { return new Unknown(); }
}

// The biller did not answer clearly. The money stays held until we know the result.
class Unknown extends PaymentState {
  status = 'Unknown';
  complete() { return new Completed(); }
  fail() { return new Failed(); }
}
```

The base class `PaymentState` refuses every action. Each status adds only what it allows, so a forgotten action is **refused**, not allowed.

`PaymentLifeCycle` asks the current state:

```js
complete() { this.state = this.state.complete(); }
```

| Role in the pattern | In PayLink |
| --- | --- |
| Context | `PaymentLifeCycle` |
| State | `PaymentState` |
| Concrete states | `Initiated`, `FundsHeld`, `SentToBiller`, `Unknown`, `Failed`, `Completed`, `Rejected`, `Refunded` |

`changePaymentStatus` is the only code that changes a saved payment. It locks the payment, asks `PaymentLifeCycle`, and saves the new status with one history row.

## AI prompt and answer

- **Prompt:** Beshoy asked Claude Code "start but make all the code with the simplest way". Issue #38 asks for three commits: failing tests, simple conditions, and one class for each state. The details are in the [prompt log](../prompt-log/beshoy.md).
- **Answer:** the two versions above.

## Critique

- **The pattern is more code than we need for the rules alone.** A small table that lists the allowed next statuses would also work, and it is shorter. The classes are easier to read one status at a time.
- **The states only check the rules.** They do not move money or send events. `PaymentOutcomeService` does that, because it needs the database transaction. In a full State pattern, some people would expect that behaviour inside the states.
- **The rules are written twice:** here, and in a database check on `payment_state_history`. This is safer, but a new status means changing both.
- **The classes do not protect against two requests at the same time.** The database lock does that. Without it, two requests could both read `SentToBiller`, and both would be allowed.
