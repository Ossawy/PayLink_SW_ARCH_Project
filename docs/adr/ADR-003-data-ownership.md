# ADR-003 Module-owned writes in one PostgreSQL database

**Status** Accepted. Approved by the team in [#143](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/143).

## Decision

Use one PostgreSQL database with a single writing module for each table. Modules call owner-provided application interfaces to change records. Pass the same checked-out transaction client to each owner participating in an atomic change. The seed CLI provisions development fixtures explicitly. It is outside the normal module write paths.

When a customer confirms payment, Payments opens a transaction. Wallet reserves the total and appends its ledger movement. Payments records the state and Audit and Outbox record their own rows on the same client. Commit those changes together. If any write fails, roll them all back. Send the biller request after commit.

A separate database per module would isolate credentials, schemas and deployment changes. Reserving a wallet hold and recording the payment would then require coordination across databases, such as a saga with compensating actions. That adds intermediate states and recovery paths. In the shared database, a single commit keeps the hold and payment consistent. Shared migrations, lock contention and cross-module foreign keys require coordination. Review cross-module constraints with both owners and keep cross-table workflow checks in the owning applications.

## Table ownership

| Reviewer | Sole writer | Tables |
| --- | --- | --- |
| Hamza | Accounts | `users` |
| Hamza | Wallet | `wallets`, `ledger_entries`, `wallet_topups`, `fund_holds` |
| Hamza | Biller Catalog | `service_categories`, `billers`, `biller_services` |
| Hamza | Fees and Commissions | `fee_rules`, `promotions`, `payment_financial_records` |
| Hamza | Fraud Checks | `limit_rules` |
| Hamza | Audit | `audit_logs` |
| Beshoy | Payment Processing | `bill_inquiries`, `payments`, `payment_state_history`, `payment_retries` |
| Ahmed Ali | Biller Integration | `biller_callbacks` |
| Ahmed Ali | Notifications | `notifications` |
| Ahmed Ali | Reconciliation | `settlement_records`, `reconciliation_reports`, `reconciliation_results` |
| Ahmed Ali | Outbox | `outbox_events` |

## Review points

- The database stores EGP amounts as `NUMERIC(18,2)` and keeps historical pricing links by fee rule ID and version. The owner modules enforce cross-row guarantees, including promotion overlap, wallet balance checks and matching a payment to its quote.
- Issue #8 makes `outbox_events.payment_id` nullable for reconciliation events. Provisional FR-27 and single-use inquiry constraints are deferred. The canonical callback index applies only to canonical receipts with a deduplication key. The biller integration owner still needs to confirm how a receipt qualifies.
- The initial seed field keys are `meterNumber`, `accountNumber` and `phoneNumber`. Adapter owners should confirm the AquaCo and TopUpNet names and the shape of the required-fields JSON before wiring the contracts.
- The seed includes two internet fee tiers without a live NetCo adapter and one inactive development promotion. Commission (40%), velocity (more than five in 60 seconds, blocked for ten minutes), live timeout (ten seconds), status query timing (1, 5 and 15 minutes) and the three-notification-retry budget remain configuration for the respective feature owners. Section 9 of the requirements tracks open interpretations.

## Local setup

The API reads `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` and optional `DB_PORT` (5432 by default). It applies pending migrations before listening. The health endpoint still reports API liveness.

After the API has migrated a disposable development database, set the same database variables and `SEED_PASSWORD_HASH` to a development-only hash in the format agreed by the Accounts owner. Run `node scripts/seed.js` explicitly. Existing user records and configured rows are preserved. Before running the integration spec, point `PAYLINK_H1_TEST_DATABASE_URL` at a fresh, dedicated PostgreSQL test database. Run `npm test -- --runTestsByPath src/shared/database/database.integration.spec.js`.
