# PayLink final grading checklist

Working checklist for [H8, issue #132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132), based on plan sections 8.4–8.6 and 9. **Verified** applies to the named scope. **Interim** means focused evidence exists and the remaining check is explicitly listed. **Pending** means integrated or release evidence is still needed. Fill in the final revision in the [report draft](report/final-draft.md).

## System, deployment and tests

| Grading item | Status | Evidence or remaining check |
| --- | --- | --- |
| Two-command setup on a clean machine | Verified for the clean clone | Docker Compose started the stack from a fresh clone on a362d6e. Demo data was seeded separately. [Payment evidence](report/clean-clone-payments.md) |
| API, worker, PostgreSQL, RabbitMQ and three mocks healthy | Verified on the clean clone | All three provider payment flows completed against the Compose stack. [Payment evidence](report/clean-clone-payments.md) |
| At least six modules with public interfaces and tests | Verified | Nine modules, each with an `index.js` that the others import, and eight shared ports. The tests are in the modules and in `test/`. [Module map](../src/modules/README.md) · [Ports](../src/shared/contracts/ports.js) · [Final review](final-review.md) |
| At least ten tables and tracked migrations | Verified on merged H1 | H1 has 23 baseline tables and versioned migrations. [H1 PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/143) · [ADR-003](adr/ADR-003-data-ownership.md) |
| At least 20 endpoints documented in OpenAPI | Verified | All 36 endpoints show their answers and errors, and a test fails when one does not. [openapi.json](openapi.json) · [Test](../test/api/payments.spec.js) |
| ElectroCo v2 and isolated changes | Verified | Eight files in the ElectroCo adapter and mock directories. [Tag diff](electroco-v2-change.md) |
| Business values come from configuration | Verified | Administrators change fees, limits and promotions without a restart. Timeouts, retries, commission and the velocity limit come from settings. [Admin test](../test/integration/admin-rules.spec.js) · [Settings](../src/shared/config/settings.js) · [Settings test](../src/shared/config/settings.spec.js) |
| Simple client | Verified | In every CI run, the command-line client registers a customer and pays all three billers in Docker. [Client](../scripts/paylink-cli.js) · [CI steps](../.github/workflows/ci.yml) |
| Push pipeline lints, builds, tests, reports coverage and builds images | Verified | Every push lints, builds, runs all tests with PostgreSQL and RabbitMQ, reports coverage, builds the images and starts all seven containers. [Passing main CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50342279893) |
| Main deploys locally, checks health and supports rollback | Verified | Hosted rollback smoke passed. The self-hosted runner deployed 599c377 and the readiness check confirmed PostgreSQL and RabbitMQ. [Deployment](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50342279893/job/155304998393) |
| All eight hard cases | Verified | All eight passed on a362d6e. [CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50331334891/job/155259477168) |
| Correctness | Verified for the benchmark | Zero duplicate charges, incorrect captures, negative balances or unreconciled wallets. [Output](testing/results/2026-12-18-docker-h7.txt) |
| Performance at 100 payments per second for 60 seconds | Measured | 6,000 of 6,000 in 60.11 s at 99.82/s. p95 1,760 ms, slowest 2,384 ms. [Output](testing/results/2026-12-18-docker-h7.txt) |
| Resilience when one biller is down | Verified | Both unaffected billers completed in all six outage or slowdown scenarios. [Tests](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/174) |
| Modifiability when adding a biller | Verified | A fourth biller pays with one new adapter and a catalog row, without a change in Payment Processing. [HC-08](../test/hard-cases/hc-08-new-biller.spec.js) |
| Audit trail for every money movement | Verified for the benchmark | Zero mismatches in 13,200 ledger movements. [Output](testing/results/2026-12-18-docker-h7.txt) |
| Domain line coverage above 70% | Verified | 96.35% of configured lines. 520 tests in 67 suites. [CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50331334891/job/155259477168) |
| Three complete TDD histories | Verified | Payment State, Fees, Fraud and Notification retries each have a failing test, the code and a cleanup as separate commits in `main`. [TDD evidence](testing/tdd-evidence.md) · [Commit sequences](report/final-draft.md#testing-and-measured-targets) |

## Functional requirements

Priorities follow [requirements.md](requirements.md). Verify every Must and Should on the submitted revision.

| ID | Priority | Status and evidence |
| --- | --- | --- |
| FR-1 | Must | Verified. Basic customer registration creates an empty EGP wallet. [Accounts integration](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-2 | Should | Verified. An administrator upgrades a customer to Verified. The test asserts the resulting profile and audit entry. [Accounts integration](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-3 | Must | Verified. Available and held balances stay separate and reconcile with ledger entries. [Wallet tests](../src/modules/accounts-wallet/wallet.service.spec.js) |
| FR-4 | Must | Verified. Confirmed card top-ups and agent-only cash deposits are covered. [Deposit integration](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-5 | Must | Verified. Wallet balances reconcile against recorded movements in PostgreSQL. [Ledger reconciliation test](../test/integration/load-correctness.spec.js) |
| FR-6 | Must | Verified. Administrators manage catalog entries. A disabled biller cannot be used for a new payment even with a prior inquiry. [Disabled-biller regression](../test/integration/authenticated-payment.spec.js) |
| FR-7 | Must | Verified. The catalog returns available billers and hides disabled entries from new payments. [Catalog integration](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-8 | Must | Verified. The quote includes the bill amount, fee and total. [AquaCo quote test](../test/integration/aquaco-payment.spec.js) |
| FR-9 | Must | Verified for all three billers on a362d6e. [Payment evidence](report/clean-clone-payments.md) |
| FR-10 | Must | Verified. Concurrent requests with the same key produce one payment and one charge. [HC-01](../test/hard-cases/hc-01-duplicate-request.spec.js) |
| FR-11 | Must | Verified. The State tests exercise the nine allowed transitions and reject the others. [Payment State tests](../src/modules/payment-processing/domain/payment-life-cycle.spec.js) |
| FR-12 | Must | Verified. AquaCo refusal releases the full hold and reports the reason. [HC-03](../test/hard-cases/hc-03-biller-refusal.spec.js) |
| FR-13 | Must | Verified. A slow biller leaves the payment Unknown and funds held. The status re-query tests cover recovery. [HC-02](../test/hard-cases/hc-02-slow-biller.spec.js) |
| FR-14 | Must | Verified. Concurrent and repeated TopUpNet callbacks complete the payment once. [HC-06](../test/hard-cases/hc-06-duplicate-callback.spec.js) |
| FR-15 | Must | Verified. ElectroCo, AquaCo and TopUpNet completed on the clean Docker stack. [Three-biller evidence](report/clean-clone-payments.md) |
| FR-16 | Must | Verified. Fee strategies and promotion behavior are tested. An existing inquiry retains its quoted fee across a promotion change. [Pricing regression](../test/integration/authenticated-payment.spec.js) |
| FR-17 | Should | Verified. An authenticated agent pays for a customer and earns one audited 1.00 EGP commission after a 2.50 EGP fee. [Agent commission integration](../test/integration/authenticated-payment.spec.js) |
| FR-18 | Must | Verified. Single-payment and daily limits produce specific refusal codes. [Limit-rule tests](../src/modules/fraud-checks/domain/rules.spec.js) |
| FR-19 | Should | Verified. The sixth qualifying request triggers a ten-minute block. Idempotent replay leaves the count unchanged and the customer can pay once the block expires. [Velocity integration](../test/integration/authenticated-payment.spec.js) |
| FR-20 | Must | Verified. Support can find a payment by reference and see its complete history and reason. Other roles are denied. [Payment lookup tests](../test/api/payments.spec.js) · [Role tests](../test/api/roles.spec.js) |
| FR-21 | Should | Verified. Support can block and unblock accounts. The audit records each action, and manual unblocking preserves an active temporary block. [Block and audit tests](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-22 | Must | Verified. Completed and failed payments each produce SMS and push for a customer with SMS contact details. [Notification integration](../test/integration/notifications.spec.js) |
| FR-23 | Should | Verified. An SMS outage triggers three scheduled retries and records Undelivered after they fail. [HC-05](../test/hard-cases/hc-05-sms-down.spec.js) |
| FR-24 | Should | Verified. Versioned fee and limit changes take effect on the next request without a restart. [Admin rule integration](../test/integration/admin-rules.spec.js) |
| FR-25 | Must | Verified. The load verifier checks every movement in scope for a matching audit record. Account and admin action tests exercise their audit paths. [Money audit integration](../test/integration/load-correctness.spec.js) · [Account audit tests](../src/modules/accounts-wallet/accounts.integration.spec.js) |
| FR-26 | Should | Verified. Reconciliation flags discrepancies without changing a failed payment. The Cairo scheduler and report API are tested separately. [HC-07](../test/hard-cases/hc-07-settlement-difference.spec.js) · [Daily schedule tests](../src/modules/reconciliation/domain/cairo-schedule.spec.js) · [Report API tests](../src/modules/reconciliation/adapters/reconciliation.controller.spec.js) |
| FR-27 | Could | Optional · Completed-payment refund approval remains an open decision. A failed payment releases its hold separately. [Requirements](requirements.md) |
| FR-28 | Could | Optional · Daily totals have no release evidence recorded. |

## Documents, demo and submission

| Check | Status | Evidence or remaining check |
| --- | --- | --- |
| Three ADRs comparing at least two options each | Verified | [ADR-001](adr/ADR-001-architecture-style.md) compares three styles, [ADR-002](adr/ADR-002-module-communication.md) four ways to communicate, and [ADR-003](adr/ADR-003-data-ownership.md) one shared database with a database for each module. |
| One-page architecture analysis and one-page deployment comparison | Verified | [Architecture quality](architecture-quality.md) uses measured results. [Deployment comparison](deployment/comparison.md) compares a laptop, a cloud VM and managed containers on cost, scaling and risk. |
| Pattern notes and folder map | Verified for the folder map | [Pattern catalogue](patterns/README.md) maps seven patterns. Strategy and Chain note where the original prompt was unavailable. |
| Combined prompt log and AI lessons | Verified | [Team Phase 2 log](prompt-log.md) records 21 entries: 8 accepted, 10 fixed, and 3 rejected. [Report](report/final-draft.md#ai-use-and-release-evidence) discusses the review corrections. |
| Requirements and diagrams agree with final code | Verified for the state and database diagrams | The [state diagram](design/05-payment-state.puml) shows the nine transitions in the code. The [database diagram](design/06-database-er.puml) has all 23 tables, and also `refund_requests` for the optional FR-27, which was not built. |
| One final PDF of 15 pages or fewer | Verified for page count | [Six-page PDF](PayLink_Final_Report.pdf). Team sign-off and the demo link are tracked in [#190](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/190). |
| Eight-minute demo with all three teammates | Interim | [Script](demo.md) covers wallet balances before and after a successful payment, a failed payment’s hold release and SMS, and pipeline deployment. Record and verify signed-out playback. |

- [x] Confirmed the GitHub repository is [private](https://github.com/Ossawy/PayLink_SW_ARCH_Project).
- [ ] Confirm main protection and staff access. Verify instructor approval for any changes to the team.
- [ ] Review the release files and demo for credentials or personal data. Close or explain all remaining issues and PRs.
- [ ] Verify the final tag points to the submitted main commit, its pipeline passes, and the tagged revision contains the report and working demo link. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)
- [ ] Upload the final PDF to the course page, save the receipt and verify staff access.
- [ ] Each teammate rehearses a live change and can explain every file they committed.
