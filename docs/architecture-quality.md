# Architecture quality analysis

PayLink is a modular monolith: one NestJS app and one PostgreSQL database, split into modules that talk only through the ports in `src/shared/contracts/ports.js` ([ADR-001](adr/ADR-001-architecture-style.md)). This page checks three qualities against real results.

## Performance

**Target (NFR-2):** 100 payments per second for one minute, against the mock billers.

**Result:** on one laptop, PayLink completed 6,000 of 6,000 payments in 60 seconds, twice. This result is only for this setup: ElectroCo mock only, 16 cores, Node.js 24, PostgreSQL 19, no Docker, plugged in. We have no result yet for the Docker system or for a mix of all three billers.

Both runs used `test/load/payments.js` on commit [`49c0d35`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/49c0d35), which is in `main` with #172.

| | [Run 1](testing/results/2026-12-18-run-1.txt) | [Run 2](testing/results/2026-12-18-run-2.txt) |
| --- | --- | --- |
| Time | 60.01 s | 60.01 s |
| Completed | 6,000 of 6,000 | 6,000 of 6,000 |
| Completed per second | 99.98 | 99.98 |
| Errors and timeouts | 0 | 0 |
| 95% finished within | 43.8 ms | 34.1 ms |
| Slowest | 274.4 ms | 192.0 ms |
| Wallets checked | 1,200 | 1,200 |
| Ledger movements checked | 13,200 | 13,200 |
| Double charges | 0 | 0 |
| Wrong captures | 0 | 0 |
| Negative balances | 0 | 0 |
| Wallets that do not add up | 0 | 0 |
| Wrong audit records | 0 | 0 |

The runner sends 100 payments per second and divides by the whole time, also the wait for the last answer. That is why the rate is 99.98 and not 100. Run 1 also recorded database and CPU statistics and printed its progress while it prepared the bills. The payments and the checks were the same.

**A warning about this number:** two runs the night before were much slower: [9.8 per second with the normal 10 database connections](testing/results/2026-12-18-slow-10-connections.txt) and [7.7 per second with 50](testing/results/2026-12-18-slow-50-connections.txt). The laptop was on battery then, and it shut down with an empty battery within an hour. That is the likely reason, but we did not prove it. The money stayed correct in those runs too, although most requests timed out.

**Why:** every payment opens a few short database transactions: hold the money, send to the biller, save the outcome. The biller call itself runs outside any transaction, so a slow biller does not hold database locks. The customer's account is locked while the money is held. This keeps the money correct (hard cases 1 and 4), but payments of one customer wait for each other.

**Weak points:** one Node.js process and one database do all the work. We tested exactly 100 payments per second, so we do not know the real maximum. On a computer that is too slow, requests wait more than 5 seconds for one of the 10 database connections and then fail. More API copies are possible, because all state is in PostgreSQL.

## Availability

**Target (NFR-3):** a problem at one biller must not stop payments to the others.

**Result:** this evidence is from #174, which is **not in `main` yet** (commit [`3a255f7`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/3a255f7), [passing CI run](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50202970895)). Its `test/integration/resilience.spec.js` pays all three billers at the same moment while one of them is down or too slow. In all 6 cases, the other two payments completed and only the problem biller's money stayed held. Hard case 2, already in `main`, shows that a biller that does not answer within the time limit makes the payment Unknown, with the money held, and that PayLink asks again after 1, 5 and 15 minutes. Hard case 5, which is also not in `main` yet (#169), shows that a broken SMS provider does not change the payment.

**Why:** every biller has its own adapter with its own time limit, and no shared queue waits for one biller. An unclear answer never fails a payment, so no money is lost or charged twice. Notifications are sent after the payment is saved, through events (Observer).

**Weak points:** the whole system is one process. If the API or the database stops, every biller stops. There is no circuit breaker. While a biller is too slow, PayLink keeps calling it, and each of its customers waits the full 10 seconds before getting Unknown.

## Modifiability

**Target (NFR-4):** a new biller needs only the Biller Integration module and configuration.

**Result:** hard case 8, already in `main`, adds a fourth biller with one adapter and a row in the catalog, and pays through it without changing the payment code. The ElectroCo v2 change is **not in `main` yet** (#173, commit [`be043ae`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/be043ae), [passing CI run](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50202965373)). It touched only `src/modules/biller-integration/electroco/` and `mocks/electroco/`: `git diff` against `main` shows no other file.

**Why:** payments know only the `BillerGateway` interface. The Factory picks the adapter by the code saved in the database, and the Adapter hides each biller's format (JSON, XML or callbacks).

**Weak points:** the adapter list in `biller-integration/index.js` is still edited by hand. A wrong adapter code in the database is found only when a customer uses that biller. All modules share one database, so a change to a table can affect other modules. [ADR-003](adr/ADR-003-data-ownership.md) reduces this by allowing only one module to write each table.
