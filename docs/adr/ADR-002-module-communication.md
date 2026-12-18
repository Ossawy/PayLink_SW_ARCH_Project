# ADR-002: Module communication and move to events

**Status:** Accepted. Approved by the team in [#178](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/178).

## Context

PayLink started as a hexagonal modular monolith ([ADR-001](ADR-001-architecture-style.md)) with single-module table ownership ([ADR-003](ADR-003-data-ownership.md)). Different module interactions have different consistency and availability needs:

- **Synchronous financial invariants** (wallet holds/captures/releases, fraud limit checks, fee calculation, ledger and audit writes) must commit or roll back atomically in one PostgreSQL transaction.
- **Asynchronous follow-up work** (customer SMS/push notifications and nightly settlement reconciliation) must never slow down or fail a live bill payment, must survive process restarts, and should scale or restart independently of the HTTP API.

Phase 2 first delivered Notifications with an in-process Observer event bus (`EventBus` + `afterCommit`), then evolved Notifications and Reconciliation onto a durable message broker and a separate worker process.

## Options Considered

| Option | Consistency & Durability | Failure Isolation | Operational Complexity |
| --- | --- | --- | --- |
| **1. Direct in-process calls** | Atomic if sharing `tx`, or lost on crash after commit | Poor — slow/failing notification or reconciliation code couples directly to payments | Lowest (1 process) |
| **2. In-process event bus (`afterCommit`)** | Weak — events in memory are lost if the API crashes right after commit | Medium — subscriber errors are isolated, but work still shares API CPU/memory and lifecycle | Low (1 process) |
| **3. Transactional Outbox + RabbitMQ + Worker (chosen)** | Strong — `outbox_events` commits in the payment transaction; relay publishes with broker confirms; consumers ack only after DB commit | High — payments succeed even while RabbitMQ or the worker is down; poison messages route to a DLQ without blocking valid work | Moderate (API + Worker + RabbitMQ) |
| **4. Separate microservices with separate databases** | Hard — requires distributed sagas and compensating transactions across wallets and payments | Highest | Highest (too costly for a 3-person team) |

## Decision

PayLink uses **two communication styles by design**:

1. **Direct port calls inside a shared PostgreSQL transaction** for core payment invariants (`AccountsPort`, `WalletPort`, `CatalogPort`, `FeesPort`, `FraudPort`, `AuditPort`).
2. **Transactional Outbox + RabbitMQ (`paylink.events` topic exchange) + a separate worker process (`src/worker.js`)** for Notifications and Reconciliation:
   - `EventPublisher.publish(tx, event)` keeps the exact same contract, so **payment code does not change**.
   - In broker mode (`EVENT_TRANSPORT=rabbitmq`), `publish(tx, event)` writes the event envelope into `outbox_events` on `tx`. A rolled-back payment leaves zero outbox rows.
   - `OutboxRelay` claims pending rows with `FOR UPDATE SKIP LOCKED` leases (safe across multiple relays), publishes persistent messages to `paylink.events` with publisher confirms, and marks rows `Processed` only after broker confirmation. Failed deliveries back off and transition to `NeedsReview` after bounded attempts.
   - `src/worker.js` runs as a separate NestJS application context with no HTTP endpoints and no migrations. It consumes:
     - `paylink.notifications` (`payment.completed`, `payment.failed`) → `NotificationService`
     - `paylink.reconciliation` (`reconciliation.requested`) → `ReconciliationService`
     - `paylink.payment-outcomes` (`reconciliation.outcome-found`) → `PaymentOutcomePort.applyOutcome`
   - Consumers enforce bounded prefetch, ack only after local persistence commits, deduplicate redeliveries via database unique constraints, and route invalid or exhausted messages to `paylink.events.dlq`.
   - The nightly Cairo-time reconciliation schedule runs in one place only (`RECONCILIATION_SCHEDULER_ENABLED=false` in the API, `true` in the worker).

## Trade-offs and Consequences

- **At-least-once delivery:** Every consumer must be idempotent (`notifications` unique key on `(payment_id, recipient_id, event_type, channel)`, `reconciliation_reports` unique key on `(biller_id, report_date)`, and idempotent `PaymentOutcomePort.applyOutcome`).
- **Eventual consistency for side effects:** Notifications and worker-triggered reconciliation run slightly after the payment commits.
- **Additional moving parts:** Docker Compose and CI now manage RabbitMQ and the worker container alongside the API, PostgreSQL, and mock billers.
