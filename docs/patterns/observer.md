# Observer pattern: payment outcomes notify customers without coupling

## 1. Problem

A completed or failed payment must send the customer an SMS and a push message (FR-22). A notification failure must never roll back, delay or change the payment itself, and Payment Processing must not know that notifications exist. More listeners may subscribe later, so the payment code should announce "payment completed" or "payment failed" once and stay independent of who reacts.

## 2. Code before

The first version (commit [`12a1df22fe4fde61236b23b43cf85cc851af80eb`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/12a1df22fe4fde61236b23b43cf85cc851af80eb)) made `PaymentOutcomeService` import and call `NotificationService` directly after its payment transaction:

```js
import { NotificationService } from '../../notifications/application/notification.service.js';

// In applyOutcome(), after the payment transaction returned:
if (result.applied && finalEvent) {
  try {
    await this.notifications.handlePaymentEvent(finalEvent);
  } catch (error) {
    this.logger.error('Could not notify the customer about the payment outcome', error.stack);
  }
}
```

The event was already published through `EVENT_PUBLISHER`, but `NotificationsModule` did not subscribe. Payment Processing still imported `NotificationsModule` and awaited the notification flow, so a slow contact lookup or provider call delayed the payment response and callback handling. The try/catch stopped errors from undoing the payment, but the module boundary was broken.

## 3. AI prompt and answer

> Refactor the direct NotificationService call out of PaymentOutcomeService. Publish payment.completed and payment.failed as shared events after the payment transaction commits, let Notifications subscribe through an in-process EventBus, and keep a failing or slow subscriber from affecting the payment or the publisher.

The assistant first proposed publishing the event inside the transaction and awaiting subscribers before returning, so tests would be simpler. I rejected that: a notification or subscriber error could delay or fail the payment, and it would still couple the payment request to notification speed. Instead the publisher queues dispatch on the transaction's after-commit callback, and subscribers run independently through `Promise.allSettled`.

## 4. Critique

- The direct call in [`12a1df2`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/12a1df22fe4fde61236b23b43cf85cc851af80eb) was deliberately kept for one commit to show the coupling. It made `payment-processing` import `notifications`, so Payment Processing had to be changed whenever notification behavior changed.
- Awaiting the list of subscribers inside `EventPublisher.publish` would let one slow subscriber hold up the payment response. The final publisher only schedules `bus.publish(event)` after commit and logs publish errors; the caller is never blocked by notification work.
- Dispatching on the commit hook is important: an event queued during a transaction that later rolls back must never escape. `TransactionRunner` clears the queue on rollback and runs it only after a successful commit.
- Each subscriber is isolated with `Promise.allSettled`. One failing subscriber is logged and does not stop other subscribers or break the publisher.
- Notifications are saved in their own transaction before any simulated sender is called, with a unique key on `(payment_id, recipient_id, event_type, channel)` and `next_retry_at` already due for the first attempt, so repeated events create no new messages and a committed row is recoverable. Immediate delivery and the retry job claim rows through the same short lease, so both paths cannot send the same row at once. A claimed row with no `first_attempt_at` is treated as the initial send, so an initial failure still schedules retry 1 from the first configured delay and keeps all three retries.
- `EventBus.whenIdle()` drains background publishes for graceful shutdown and deterministic tests.

## 5. Final code

- `src/shared/events/transaction-events.js` queues callbacks per transaction; `src/shared/database/transaction-runner.js` clears them on rollback and runs them after a successful commit.
- `src/shared/events/event-publisher.js` validates the event envelope and queues the publish after commit. `src/shared/events/event-bus.js` is the in-process Observer hub with `subscribe`, `publish`, `Promise.allSettled` isolation and `whenIdle()`.
- `src/modules/payment-processing/application/payment-outcome.service.js` injects `EVENT_PUBLISHER` and publishes `payment.completed` and `payment.failed` inside its transaction. It contains no notification imports or references.
- `src/modules/notifications/application/notification.subscriber.js` subscribes `NotificationService.handlePaymentEvent` to both event types on module init and unsubscribes on destroy.
- `src/modules/notifications/application/notification.service.js` saves one SMS and one Push per final outcome, skips repeated events, reads contact details through `ACCOUNTS_PORT`, and applies the three-retry policy from `src/modules/notifications/domain/retry-policy.js` and configuration from `notification-settings.js`.
- `src/modules/notifications/adapters/simulated-channels.js` provides SMS, email and push senders behind `NotificationGateway`, with a failing switch. `src/modules/notifications/domain/templates.js` renders completed and failed messages naming the payment reference and failure reason.
- `src/modules/notifications/application/notification-jobs.js` retries due messages with saved `next_retry_at` and the same lease-claim query as immediate delivery, and `src/modules/notifications/adapters/notification.controller.js` exposes `GET /support/notifications` to the Support role.
- Tests: `src/shared/events/event-bus.spec.js`, `notification.subscriber.spec.js`, `notification.service.spec.js`, `notification-jobs.spec.js`, `test/integration/notifications.spec.js`, `test/integration/notification-recovery.spec.js`, `test/integration/support-notifications.spec.js` and `test/hard-cases/hc-05-sms-down.spec.js` cover subscribing, failing subscriber isolation, both outcomes, repeated events, Unknown payments, attempts and retries with a fake clock, recovery after an unsent committed row, the support API and HC-05.
