# Architecture quality analysis

PayLink is a modular monolith: one NestJS app and one PostgreSQL database, split into modules that talk only through the ports in `src/shared/contracts/ports.js` ([ADR-001](adr/ADR-001-architecture-style.md)). This page checks three qualities against real results.

## Performance

**Target (NFR-2):** 100 payments per second for one minute, against the mock billers.

**Result:** the target is met on one laptop (16 cores, Node.js 24, PostgreSQL 19, the ElectroCo mock, no Docker). `test/load/payments.js` sent 6,000 payments in 60 seconds, and we ran it twice on 18 December with the laptop plugged in:

| Run | Completed | Per second | 95% finished within | Slowest |
| --- | --- | --- | --- | --- |
| 1 | 6,000 of 6,000 | 100 | 44 ms | 274 ms |
| 2 | 6,000 of 6,000 | 100 | 34 ms | 192 ms |

The runner's check found no double charge, no negative balance and no ledger movement without its audit record, across 1,200 wallets and 13,200 movements.

**A warning about this number:** two runs the night before, one with the same code and one with 50 database connections, reached only 8 to 10 payments per second. The laptop was on battery then, and it shut down with an empty battery within an hour. That is the likely reason, but we did not prove it. The money stayed correct in those runs too, although most requests timed out.

**Why:** every payment opens a few short database transactions: hold the money, send to the biller, save the outcome. The biller call itself runs outside any transaction, so a slow biller does not hold database locks. The customer's account is locked while the money is held. This keeps the money correct (hard cases 1 and 4), but payments of one customer wait for each other.

**Weak points:** one Node.js process and one database do all the work. We tested exactly 100 payments per second, so we do not know the real maximum, and we have no result from the Docker system. On a computer that is too slow, requests wait more than 5 seconds for one of the 10 database connections and then fail. More API copies are possible, because all state is in PostgreSQL.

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
