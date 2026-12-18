# Architecture quality analysis

PayLink is a modular monolith: one NestJS app and one PostgreSQL database, split into modules that talk only through the ports in `src/shared/contracts/ports.js` ([ADR-001](adr/ADR-001-architecture-style.md)). This page checks three qualities against real results.

## Performance

**Target (NFR-2):** 100 payments per second for one minute, against the mock billers.

**Result:** **the target is not met.** We ran `test/load/payments.js` once on one laptop (16 cores, Node.js 24, PostgreSQL 19, the ElectroCo mock, no Docker). It sent 6,000 payments in 60 seconds. Only 733 completed within 15 seconds, which is about 10 payments per second. 4,724 requests timed out and 543 failed. Most failures were requests that waited more than 5 seconds for a free database connection ("timeout exceeded when trying to connect"). The API keeps at most 10.

The money stayed correct even under this load. The runner's check found no double charge, no negative balance, no wrong capture and no ledger movement without its audit record, across 1,200 wallets and 9,629 movements. Payments that stopped in `FundsHeld` or `SentToBiller` keep their money held. PaymentJobs is built to pick them up after the result deadline: it sends a `FundsHeld` payment, and asks the biller again about a `SentToBiller` one. This run did not check that step.

A second run with 50 connections was not better: about 8 payments per second. So the number of connections is not the real limit. Each payment keeps its connections too long, and we have not found why yet. Running the test in Docker on Linux may also give a different number than this Windows laptop.

**Why:** every payment opens a few short database transactions: hold the money, send to the biller, save the outcome. The biller call itself runs outside any transaction, so a slow biller does not hold database locks. The customer's account is locked while the money is held. This keeps the money correct (hard cases 1 and 4), but payments of one customer wait for each other.

**Weak points:** PayLink is about ten times too slow for the target, and the cause is still open. One Node.js process and one database do all the work. More API copies are possible, because all state is in PostgreSQL, but they will not help until each payment uses its connections for a shorter time.

## Availability

**Target (NFR-3):** a problem at one biller must not stop payments to the others.

**Result:** `test/integration/resilience.spec.js` (#174) pays all three billers at the same moment while one of them is down or too slow. In all 6 cases, the other two payments completed and only the problem biller's money stayed held. Hard case 2 shows that a biller that does not answer within the time limit makes the payment Unknown, with the money held, and that PayLink asks again after 1, 5 and 15 minutes. Hard case 5 shows that a broken SMS provider does not change the payment.

**Why:** every biller has its own adapter with its own time limit, and no shared queue waits for one biller. An unclear answer never fails a payment, so no money is lost or charged twice. Notifications are sent after the payment is saved, through events (Observer).

**Weak points:** the whole system is one process. If the API or the database stops, every biller stops. There is no circuit breaker. While a biller is too slow, PayLink keeps calling it, and each of its customers waits the full 10 seconds before getting Unknown.

## Modifiability

**Target (NFR-4):** a new biller needs only the Biller Integration module and configuration.

**Result:** hard case 8 adds a fourth biller with one adapter and a row in the catalog, and pays through it without changing the payment code. The ElectroCo v2 change (#173) touched only `src/modules/biller-integration/electroco/` and `mocks/electroco/`: `git diff` against `main` shows no other file.

**Why:** payments know only the `BillerGateway` interface. The Factory picks the adapter by the code saved in the database, and the Adapter hides each biller's format (JSON, XML or callbacks).

**Weak points:** the adapter list in `biller-integration/index.js` is still edited by hand. A wrong adapter code in the database is found only when a customer uses that biller. All modules share one database, so a change to a table can affect other modules. [ADR-003](adr/ADR-003-data-ownership.md) reduces this by allowing only one module to write each table.
