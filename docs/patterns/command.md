# Command: asking the biller again

## The problem

Sometimes a biller does not answer in 10 seconds, so we do not know if the bill was paid. The payment becomes `Unknown` and the money stays held. We must ask the biller again after 1, 5 and 15 minutes (BR-10).

So "ask again" must be **saved** (PayLink may restart), **delayed**, and **repeated** up to three times. It must never send the payment again.

## Before: the simple version

Commit [`b9dce6e`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b9dce6e). One loop finds the work and also does it:

```js
while (retry) {
  try {
    const { id, paymentReference, billerId, billerReference } = retry;
    const biller = await this.catalog.getBiller(billerId);
    const outcome = await this.billers.get(biller.adapterCode).queryStatus({ paymentReference, billerReference });
    await this.transactions.run((tx) => this.payments.saveRetryResult(tx, id, outcome));
    await this.outcomes.applyOutcome({ paymentReference, outcome, source: OUTCOME_SOURCE.STATUS_QUERY, evidenceId: id });
  } catch (error) {
    this.logger.error(`Could not ask again about ${retry.paymentReference}`, error.stack);
  }
  retry = await this.transactions.run((tx) => this.payments.takeDueRetry(tx, now));
}
```

It passes the tests, but the loop must know **when** to run and also **how** to ask a biller.

## After: one command for each attempt

Commit [`b49592c`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b49592c). The tests did not change.

`application/commands/requery-payment.command.js` knows only **how**:

```js
async execute() {
  const { id, paymentReference, billerId, billerReference } = this.retry;
  const biller = await this.catalog.getBiller(billerId);
  const outcome = await this.billers.get(biller.adapterCode).queryStatus({ paymentReference, billerReference });

  await this.transactions.run((tx) => this.payments.saveRetryResult(tx, id, outcome));
  await this.outcomes.applyOutcome({ paymentReference, outcome, source: OUTCOME_SOURCE.STATUS_QUERY, evidenceId: id });
}
```

`application/payment-jobs.js` knows only **when**. It takes the next due attempt and runs it:

```js
let command = await this.#nextRequery(now);
while (command) {
  await this.#attempt(command.retry.paymentReference, () => command.execute());
  command = await this.#nextRequery(now);
}
```

| Role in the pattern | In PayLink |
| --- | --- |
| Command | `RequeryPaymentCommand` |
| Saved commands | Rows in `payment_retries` |
| Invoker, which runs commands | `PaymentJobs` |
| Receiver, which does the work | The biller adapter and `applyOutcome` |

## AI prompt and answer

- **Prompt:** Beshoy asked Claude Code "Start #46", after an earlier instruction: "make all the code with the simplest way". Issue #46 asks for failing tests, a simple version, and then `RequeryPaymentCommand`. The details are in the [prompt log](../prompt-log/beshoy.md).
- **Answer:** the two versions above, with tests that choose the time, so nobody waits 15 minutes.

## Critique

- **The simple version was already correct.** With only one kind of command, the pattern gives us clearer names and responsibilities, not new behaviour. It would help more with a second kind of delayed work.
- **An attempt can be lost.** We mark it as taken before we ask the biller. If PayLink stops at that moment, the attempt is not repeated. This is safe, because the other attempts and reconciliation still follow, and the money stays held.
- **The command is not saved as an object.** We save only its data in `payment_retries` and build the command again when its time comes. Saving the whole object would break when the code changes.
- **If PayLink is off for 15 minutes, all three attempts run together** when it starts again.
