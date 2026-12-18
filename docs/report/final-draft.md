# PayLink | Phase 2 final report
**Software Architecture · 18 December 2026**

**Hamza · Beshoy · Ahmed Ali**

PayLink lets customers pay bills from an EGP wallet. It quotes the bill and fee, checks fraud rules and funds, and submits the payment to a biller. The wallet and audit trail show why funds were held, captured or returned.

## Evidence at a glance
| Measure | Verified result |
| --- | --- |
| Automated tests | 527 passed across 69 suites, including all eight hard cases |
| Line coverage | 96.35% across the files included by Jest |
| Docker performance | 6,000 ElectroCo payments completed in 60.11 s at 99.82 completions/s |
| Database checks | 1,200 wallets and 13,200 ledger movements checked. Zero mismatches. |

The test and coverage figures refer to [revision 1bf93eb](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/1bf93eb545e33f048947053292e893c0c4756024), and the benchmark to [revision a362d6e](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/a362d6ee80c754a54f2de7841c684c9aae6f3b4c).

**Demo video:** [PayLink team demo](https://drive.google.com/drive/folders/1Kh1PVo_PKDGM7mAvm4k7PTDECZnodQ2o?usp=sharing)

## Team responsibilities
| Phase | Requirements and product | Architecture | Quality and DevOps |
| --- | --- | --- | --- |
| Phase 1 | Beshoy | Ahmed Ali | Hamza |
| Phase 2 | Hamza | Beshoy | Ahmed Ali |

### Decision records
[ADR-001: Modular monolith](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/adr/ADR-001-architecture-style.md) · [ADR-002: Module communication](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/adr/ADR-002-module-communication.md) · [ADR-003: Data ownership](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/adr/ADR-003-data-ownership.md)

<!-- page -->
# Architecture and trade-offs
## Runtime and transaction boundaries
![PayLink architecture](architecture.svg)

The NestJS API, worker, PostgreSQL, RabbitMQ and three mock billers run in seven Compose services. Accounts and Wallet own customers and balances. Catalog, Fees and Fraud supply service data, pricing and eligibility to Payment Processing. Biller Integration translates provider protocols. Audit records attributable actions. Notifications and Reconciliation run background work alongside payment recovery.

For a 350.00 EGP electricity bill with a 2.50 EGP fee, the API presents a 352.50 EGP quote. When the customer pays, the wallet lock serializes competing debits. Payment state and the hold are recorded together. The biller call happens after that transaction. Confirmation captures funds, refusal releases them, and an uncertain result keeps the hold while status is checked. Exact decimals keep fee, wallet and ledger amounts consistent.

PostgreSQL gives participating modules one transaction while each table retains a single writing owner. Module ports keep access explicit. The outbox records an event with the business change. A relay publishes it to RabbitMQ with confirmation, and consumers handle redelivery before acknowledging. Notifications and Reconciliation can retry independently of requests.

In-process events minimize infrastructure but leave delivery tied to one process. Adding RabbitMQ preserves the modular monolith while separating asynchronous work and supporting recovery. Separate services would also allow independent releases, at the cost of more network contracts and distributed consistency work.

## Pattern catalogue
| Pattern | Folder | Purpose |
| --- | --- | --- |
| Adapter | `biller-integration/electroco/`, `biller-integration/aquaco/`, `biller-integration/topupnet/` | Biller Integration translates provider protocols and results. |
| Factory | `biller-integration/core/` | Biller Integration resolves an adapter from the catalog code. |
| State | `payment-processing/domain/states/` | Payment Processing enforces the allowed lifecycle transitions. |
| Strategy | `fees-commissions/domain/strategies/` | Fees selects fixed, percentage, tiered and zero-fee pricing. |
| Chain of Responsibility | `fraud-checks/domain/` | Fraud evaluates rules in order and records velocity blocks. |
| Command | `payment-processing/application/commands/` | Payment recovery saves and executes a scheduled status query. |
| Observer | `shared/events/`, `notifications/application/` | Notifications react to payment events through a subscriber. |

[Pattern table and critiques](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/patterns/README.md) · [Broker and worker diagram](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/design/07-broker-worker-communication.puml) · [Payment state diagram](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/design/05-payment-state.puml)

<!-- page -->
# Architecture quality and ElectroCo v2
## Performance, availability and modifiability
**Performance.** The Docker benchmark scheduled 100 requests per second for 60 seconds. It completed 99.82 per second when the time for the last response was included. A previous laptop run outside Docker completed 99.98 per second. These runs used one mock biller and do not establish the system's peak capacity. Each wallet serializes its own debits, so traffic concentrated on a single wallet can behave differently.

**Availability.** The outage and slowdown tests exercise all three billers. In all six scenarios, both unaffected billers completed payments while the troubled biller's payment retained its hold. Worker and queue recovery improve asynchronous reliability. The API and PostgreSQL on a single host still represent shared failure points.

**Modifiability.** Hard case 8 adds a fourth provider through an adapter and catalog configuration, then pays through the existing flow. ElectroCo v2 independently shows a provider change isolated behind that boundary.

## ElectroCo v2 change
The v2 adapter translates the new field names, converts EGP to integer piasters (350.00 EGP becomes 35000), and signs requests. Other modules still see the same EGP Money and outcome types. The provider v2 field names and signing protocol are documented project assumptions.

The diff between [pre-electroco-v2](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/pre-electroco-v2) and [electroco-v2](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/electroco-v2) contains **8 files**. The mock changed in `mocks/electroco/server.js`. The remaining seven files are in `src/modules/biller-integration/electroco/`: `README.md`, `electroco.adapter.js`, `electroco.adapter.spec.js`, `electroco-v2.spec.js`, `index.js`, `v1.js` and `v2.js`.

The tag run passed 502 tests and paid and confirmed an ElectroCo v2 bill in Docker using a custom signing key. AquaCo and TopUpNet passed their API and database tests. Setting `ELECTROCO_VERSION=v1` switches the adapter back after restart.

[Architecture quality analysis](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/architecture-quality.md) · [Exact diff and v2 assumptions](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/electroco-v2-change.md) · [v2 tag CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50326285064)

<!-- page -->
# Testing and measured targets
| Hard case | Result on the tested revision |
| --- | --- |
| HC-01 · Duplicate request | Concurrent requests with one key resulted in one charge. |
| HC-02 · Slow ElectroCo | The payment became Unknown and the hold stayed in place. |
| HC-03 · AquaCo refusal | The payment was refunded, the full hold returned, and one SMS gave the reason. |
| HC-04 · Competing debits | One payment completed, one was rejected, and the balance stayed non-negative. |
| HC-05 · SMS outage | Payment completed while notification retries ended as Undelivered. |
| HC-06 · Duplicate TopUpNet callback | The payment completed and charged once. |
| HC-07 · Failed payment listed as paid | Reconciliation reported a discrepancy without changing the payment. |
| HC-08 · New biller | A fourth adapter completed payment using the existing flow. |

| Quality target | Result and scope |
| --- | --- |
| Correctness | Zero duplicate charges, incorrect captures or negative balances in the 6,000-payment run. |
| Performance | 99.82 completions/s over 60.11 s, 0 errors. p95 1,760 ms, slowest 2,384 ms. |
| Resilience | Both unaffected billers completed in all six outage or slow-provider scenarios. |
| Modifiability | Fourth adapter reused Payment Processing. ElectroCo v2 stayed in two integration folders. |
| Auditability | All 13,200 ledger movements in the benchmark passed the one-audit-record check. |
| Testability | 527 tests passed in 69 suites. Configured line coverage was 96.35%, above 70%. |

The final benchmark used Docker Desktop on Windows and the ElectroCo mock. The eight hard cases passed in hosted CI. The benchmark does not measure a mix of providers or verify every production ledger movement.

**TDD commits.** [Payment State](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/148) `b47344f → 4fba421 → b5ae9e4` · [Fee Strategy](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158) `9a09e76 → 22d195a → 81efc93` · [Fraud Chain](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159) `0604c91 → 9aedd41 → e95ffa2`.

[CI test and coverage logs](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50373846457/job/155407486107) · [Benchmark runner](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/test/load/payments.js) · [Docker benchmark output](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/testing/results/2026-12-18-docker-h7.txt)

<!-- page -->
# Pipeline, deployment and recovery
Every branch push runs Node checks and a Compose smoke test. The Node job installs from the lockfile, lints, builds, and runs Jest with disposable PostgreSQL and RabbitMQ. The Compose job exercises readiness, demo data, one payment to each of the three billers and a deploy/rollback cycle that checks the actual image tags.

On pushes to `main`, a self-hosted job waits for both hosted checks. It verifies the revision is still the tip of `main`, builds commit-tagged images, starts Compose and records the deployed version after liveness and readiness pass. The self-hosted runner deployed revision 1bf93eb, and readiness confirmed both PostgreSQL and RabbitMQ.

Rollback starts the previously recorded app and mock image tag using the same Compose project and data volumes. It checks readiness again. PostgreSQL migrations should be additive so that the older code can read the schema. Restoring a backup or applying a forward fix requires a separate recovery decision on an incompatible migration.

## Deployment comparison
| Option | Estimated cost | Scaling and main operational risk |
| --- | --- | --- |
| Local Docker Compose | Existing hardware, no extra hosting charge | Single laptop, vertical capacity, dependent on power, network and local backups. |
| Cloud VM with Compose | USD 35–45/month | Simple lift to a remote host. Team owns patching, monitoring, TLS and backup recovery. |
| Managed containers, database and broker | USD 95–130/month | Scales API and worker separately. Additional service costs and IAM/network setup. Availability depends on selected tiers. |

Estimates are the team's comparison assumptions, not invoices or current quotes. Local Compose fits the coursework. A VM keeps deployment simple for a pilot. A managed platform is appropriate when independent scaling and recovery justify its cost.

[Branch and main deployment workflow](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/.github/workflows/ci.yml) · [Successful self-hosted deployment](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50373846457/job/155409654001) · [Rollback procedure](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/deployment/rollback.md) · [Cloud assumptions and pricing sources](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/deployment/comparison.md)

<!-- page -->
# AI use and release evidence
## What the team changed after review
Hamza's five reviewed Phase 2 entries record **3 accepted, 2 fixed, 0 rejected**. Ahmed's five reviewed entries record **5 fixed**. Beshoy's eleven entries record **5 accepted, 3 fixed, 3 rejected**. The combined Phase 2 log has **21 entries: 8 accepted, 10 fixed and 3 rejected**.

AI helped draft exact Money tests, map provider formats and prepare integration and deployment workflows. Review narrowed payment re-queries to Unknown outcomes so TopUpNet could wait for its callback, and added constraints tying outbox references to the correct payment. Real PostgreSQL exposed a parameter type error that a fake repository missed. Hosted validation caught a duplicate Compose healthcheck. These checks established where human review and real dependencies changed the delivered result.

**Where AI failed.** After one slow load test, AI wrote that PayLink handles about 10 payments per second. Two later runs of the same code reached 100 per second. The laptop had been on a nearly empty battery, which is the likely reason. In one review round, Hamza found five mistakes in code that AI had written and tested, such as a missing check of the minimum and maximum amount.

[Hamza's prompt log](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/prompt-log/hamza.md) · [Ahmed's log](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/prompt-log/ahmed-ali.md) · [Beshoy's log](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/prompt-log/beshoy.md)

## Release checklist
| Evidence | Status |
| --- | --- |
| Hosted test and coverage run | Verified on 1bf93eb. |
| Docker load, wallet and audit evidence | Verified for ElectroCo on a362d6e. |
| ElectroCo v2 isolation | Verified between the two comparison tags. |
| Clean-clone payment through each provider | Verified on the clean Docker stack. AquaCo PL-5A17966A706D7219 and TopUpNet PL-CA1B314FD93954A5 both completed. ElectroCo passed the benchmark. |
| Self-hosted deployment | Verified on 1bf93eb. |
| Demo video | [Published](https://drive.google.com/drive/folders/1Kh1PVo_PKDGM7mAvm4k7PTDECZnodQ2o?usp=sharing). It opens without a login. |

[Clean-clone payment evidence](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/report/clean-clone-payments.md) · [H7 acceptance criteria](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) · [H8 acceptance and submission checklist](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) · [Demo video and script](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/main/docs/demo.md) · [Deployment issue](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)
