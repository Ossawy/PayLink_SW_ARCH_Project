# PayLink — Software Architecture final report

**Working draft · 17 December 2026**

**Team** Hamza, Beshoy and Ahmed Ali

**Release revision** Pending the verified `final` tag

PayLink lets customers pay utility bills from an EGP wallet through mock biller integrations. Its central correctness requirement is that a retry or concurrent request must never charge a customer twice or spend unavailable funds. The project uses exact decimal arithmetic, a ledger and a payment state machine to make each outcome traceable. The final submission covers the runnable system, architecture decisions, measured tests, deployment and the team's use of AI. [Student brief scope in H8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)

| Phase | Requirements and product | Architecture | Quality and DevOps |
| --- | --- | --- | --- |
| 1 | Beshoy | Ahmed Ali | Hamza |
| 2 | Hamza | Beshoy | Ahmed Ali |

## 1. Architecture and evolution

PayLink uses a NestJS modular monolith backed by PostgreSQL. Accounts and Wallet manage identity and available and held funds. Catalog exposes billers, services and required input fields. Payment Processing coordinates inquiries, fraud checks and the payment lifecycle. Biller Integration maps each provider's protocol to a common interface. Fees and Commissions price the service and store financial records. Fraud Checks applies limits and blocking rules. Audit records attributable actions. Notifications and Reconciliation are the components selected for asynchronous processing. Module ports define how these responsibilities interact. [Module map](../../src/modules/README.md) · [Database design](../design/06-database-er.puml)

The payment flow starts with an inquiry and a quote. An example electricity bill of 350.00 EGP with a 2.50 EGP fee requires a 352.50 EGP hold. The wallet locks its row before checking available funds. The payment and hold can then be recorded on the same transaction before dispatch. Confirmation captures the hold. A definitive refusal releases it, and an Unknown outcome keeps the funds held while the system checks the payment. The wallet derives balances from ledger entries. Audit entries identify the movement and are written in the same transaction. [Payment state diagram](../design/05-payment-state.puml) · [Wallet implementation](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/156)

The shared database keeps related writes atomic while assigning each table a sole writing module. Separate databases could isolate deployment and credentials, but would add cross-system coordination and recovery. Outbox records give asynchronous work a durable reference to the transaction that created it. The schema verifies that a payment-linked event refers to a notification, retry or callback belonging to the same payment. [ADR-003](../adr/ADR-003-data-ownership.md) · [H1 foundation](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/143)

ADR-001 is in review with the Factory note. **Pending** Add the accepted ADR-001 and final runtime diagram. Summarize ADR-002’s comparison of in-process events, a broker and separate services. Identify the broker and worker paths for Notifications and Reconciliation and attach evidence of the deployed behavior. [ADR-001 draft](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/147) · [Architecture review #134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) · [Broker integration #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)

## 2. Pattern catalogue

| Pattern | Where and why | Evidence |
| --- | --- | --- |
| Adapter | Biller Integration maps provider-specific fields and outcomes to a common bill and payment contract. | [ElectroCo integration PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/150) |
| Factory | The biller factory selects an adapter using the catalog’s adapter code. Payment Processing can call the selected adapter without provider-specific branches. | [Factory source](../../src/modules/biller-integration/core/biller-gateway.factory.js) |
| State | Payment Processing models allowed transitions, including the distinction between Unknown and definitive failure. | [State implementation PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/148) |
| Strategy | Pricing functions implement fixed, percentage, tiered and zero fees. Quotes preserve the selected rule version. | [H5 code and TDD history](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158) |
| Chain of Responsibility | Fraud Checks uses the first refusal to explain the result. An eligible sixth attempt also records a temporary block through Accounts when another rule supplies the refusal reason. | [H6 code and TDD history](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159) |
| Command | A re-query command represents a status check for a payment with an uncertain outcome. | [Command note](../patterns/command.md) |

**Pending** Attach each selected pattern’s code before and after, AI prompt and response, and team critique. Verify the final folder mapping with Beshoy. [Pattern review #134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)

## 3. Architecture quality

**Performance.** PostgreSQL coordinates concurrent holds using wallet-row locks. This serializes competing writes for one wallet. The H7 database-backed scenario shows why the lock is needed. System-wide throughput remains **pending**. [H7 evidence](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161)

**Availability.** An ElectroCo timeout leaves the payment Unknown and keeps the hold. The status-query path can later establish the outcome. The slow-biller hard case is available. Isolation during a cross-biller outage and broker recovery remain **pending**. [ElectroCo hard cases](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/154)

**Modifiability.** The fourth-biller test registered an additional adapter and catalog entry while reusing the existing inquiry and payment code. Its bill of 200.01 EGP used the existing 4.00 EGP internet fee tier. [H7 evidence](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161)

## 4. ElectroCo v2 change

The v2 change requires renamed fields, conversion between EGP and piastres, and request signing within the ElectroCo integration. **Pending** Add the exact v1 and v2 revisions, changed file list, adapter results and diff evidence that the other modules were unaffected. The fourth-biller test is separate evidence for extensibility. [ElectroCo v2 #101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)

## 5. Verification and results

H1 passed a clean install, lint, build, Compose startup and a 32-test run against PostgreSQL 17. H2 passed 19 focused tests during its initial review and is now merged. On H7 commit `120faca`, CI passed 240 tests across 22 suites and reported 100% line coverage for the files selected by Jest, which include shared Money and module `domain/` files. These are interim measurements. The final integrated test count, coverage scope and coverage percentage remain **pending**. [H1 CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49803215132) · [H2 review](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/145) · [H7 Node checks](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49873300250/job/153689045856)

| Feature | Test first | Implementation | Refactor |
| --- | --- | --- | --- |
| Payment lifecycle (merged) | [Specify the nine transitions](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b47344f6a9e35552f9a316d37bca56497f77d465) | [Enforce transitions with conditions](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/4fba42118dc79941fb49c385a1f5cec6830ffe71) | [Extract classes for each state](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/b5ae9e487bb246b74c9c62565992894b324d9663) |
| Fee rules (H5) | [Specify fee and commission behavior](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/9a09e76d2662c2da6d8bb42faa84b1f904efe0eb) | [Calculate exact fees and commissions](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/22d195a7501c1d69c05ff728f33222e4ebd85b8d) | [Extract fee strategies](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/81efc9301110ff24b30cef51679dca811187fc8b) |
| Fraud checks (H6) | [Specify limit and velocity refusals](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/0604c9147fc7cdfd781d7aa81e49a60a9a1c872d) | [Implement payment limit decisions](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/9aedd4179ca939b6d2aa2136b819c0af53351e92) | [Chain rules and add versioned limit administration](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/e95ffa204883e1587ab65bee81bada9e2f801f1d) |

In disposable checkouts, each test-first commit failed because the feature it imported did not exist yet. The three completed suites passed 74 tests on H7 `e6f2aa4`. This reproduces the original failures and the later passing tests. Confirm that all three histories are in the submitted tag. Notification retries are also pending as a named example in the CI roadmap. [Coverage and TDD #79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)

The authenticated PostgreSQL run on H7 `e6f2aa4` passed five scenarios. A repeated agent request and repeated biller confirmation produced one audited EGP 1.00 commission linked to the fee record. A sixth distinct payment attempt triggered a ten-minute block. Retrying the fifth request preserved its result, and normal payment resumed after the stored block and attempt window expired in the test fixture. [Integration tests](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/e6f2aa4/test/integration/authenticated-payment.spec.js)

| Case | Evidence at draft time |
| --- | --- |
| HC-01 duplicate request | HTTP test covers simultaneous requests with the same key and one charge. |
| HC-02 slow ElectroCo response | HTTP test covers a timeout and an Unknown outcome. |
| HC-03 AquaCo refusal | **Pending** integrated hold release and simulated SMS evidence. |
| HC-04 two payments, one affordable | HTTP and PostgreSQL test passed. One completed, one was rejected and the wallet did not go negative. |
| HC-05 SMS outage | **Pending** integrated notification retries and undelivered state. |
| HC-06 duplicate TopUpNet callback | **Pending** integrated callback and single-effect results. |
| HC-07 failed payment listed as paid | **Pending** reconciliation discrepancy result. |
| HC-08 adding a biller | HTTP and PostgreSQL test passed with an additional adapter and catalog configuration. |

[HC-01 and HC-02 evidence](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/154) · [HC-04 and HC-08 evidence](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) · [Latest H7 CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49873300250)

| Quality target | Current result |
| --- | --- |
| Correctness | One capture in the HC-04 wallet scenario. The final integrated duplicate and concurrency results are **pending**. |
| Performance | The workload targets 100 payments per second for 60 seconds. The fixture generator and runner exist. Completed payments per second, errors and latency are **pending**. |
| Resilience | The ElectroCo timeout scenario is covered. Payments continuing through a different biller during an outage are **pending**. |
| Modifiability | The HC-08 inquiry and payment passed with adapter and catalog additions. ElectroCo v2 diff evidence is **pending**. |
| Auditability | All three ledger movements in HC-04 had matching audit entries. The system-wide percentage is **pending**. |
| Testability | H7 reported 100% line coverage for shared Money and module `domain/` files selected by Jest. The integrated coverage result is **pending**. |

## 6. Pipeline and deployment

GitHub Actions installs from the lockfile, lints the project, builds the API and runs Jest with disposable PostgreSQL. The Compose job builds and starts the API and database, checks health and repeats the health check after a rebuild. This demonstrates repeatable startup for the components included in that run. **Pending** Attach the full-stack local deployment, image revision, final health check and an exercised rollback procedure. [Workflow](../../.github/workflows/ci.yml) · [Deployment and rollback #108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)

The `main` run at `e541311` failed while pulling PostgreSQL from Docker Hub. After the switch to Amazon Public ECR, Node checks and the API-and-database Compose smoke test passed on `main` at `35c4539`. Full-stack deployment evidence remains **pending**. [Failed main run](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49899260465) · [Registry fix PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/163) · [Passing main run](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49934159323)

A fresh local clone of H8 `093cf04` built the API and started it with PostgreSQL in an isolated Compose project. Both services became healthy and `GET /health` returned HTTP 200 with `{"status":"ok"}`. Repeat the clean-clone check with the mock billers and broker in the final stack. [Startup instructions](../../README.md#run-with-docker-compose)

| Deployment option | Cost, scaling and operational trade-off |
| --- | --- |
| Local Docker Compose | Uses existing team hardware and keeps lab setup simple. Capacity and availability depend on the host and its network. |
| Cloud VM with Compose | Offers a persistent remote host with a similar deployment layout. The team would manage patching, backups and recovery and pay for provisioned resources. |
| Managed container service | Can roll out and scale stateless API and worker instances separately. Database and broker availability still need a plan, and managed services introduce separate charges and configuration. |

**Pending** Compare the three options using the same workload, resource assumptions and dated cost estimates once the final requirements and load results are known.

## 7. AI use and lessons

The available Phase 2 log entries 18–22 contain **five entries**. Three were accepted, two were fixed and none were rejected. This is a snapshot of Hamza’s available log entries. The final team totals and the check against the required five corrected or rejected suggestions are **pending**. [Phase 2 prompt log through H2](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/e2f371e9477d5f597d16d976395c9a5287ccb2ae/docs/prompt-log.md)

The Money implementation helped establish a shared decimal contract early and supplied targeted evidence for rounding and input validation. Two review corrections show why the team checks generated output against its contracts. The retry rule was narrowed to payments that have actually entered Unknown, preserving TopUpNet’s callback waiting period. The outbox schema gained composite foreign keys so a callback, retry or notification cannot be associated with a different payment. In both cases the accepted correction was checked against the relevant lifecycle or schema. [H1 review log](../prompt-log.md)

## 8. Release and evidence

H1–H3 are on `main`, verified at `4f7e293`. The H4–H7 pull requests were merged into their respective feature bases. At the time of this review, H7 was still absent from `main`. The latest H7 Node and Compose checks passed on `e6f2aa4`. Its runtime tests cover authenticated ElectroCo payments, a concurrent top-up, private status lookup, fee quotes, agent commission and velocity. [H7 CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49943948082) · [Grading checklist](../grading-checklist.md) · [Eight-minute demo script](../demo.md)

The H7 integration revision has Compose services for the API and PostgreSQL, and the ElectroCo mock is the only mock server in that tree. The full-stack test needs the AquaCo and TopUpNet mocks, the broker and worker, and notifications and reconciliation running from the same revision. After integration, record the hard-case results, benchmark and deployment evidence against the submitted tag. [Integration #66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) · [TopUpNet #54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) · [Broker and worker #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) · [Compose and CI #79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)
