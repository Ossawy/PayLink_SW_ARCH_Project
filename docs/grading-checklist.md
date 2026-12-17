# PayLink final grading checklist

Working checklist for [H8, issue #132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132), based on plan sections 8.4–8.6 and 9. **Verified** applies to the named scope. **Interim** means feature-branch or focused-test evidence exists. **Pending** means integrated or release evidence is still needed. Fill in the final revision in the [report draft](report/final-draft.md).

## System, deployment and tests

| Grading item | Status | Evidence or remaining check |
| --- | --- | --- |
| Two-command setup on a clean machine | Interim | A fresh local clone of H8 `093cf04` built and started the API and PostgreSQL with Docker Compose. Both services were healthy and `GET /health` returned HTTP 200 with `{"status":"ok"}`. The [README](../README.md) documents this setup. Repeat on the final stack with the mock billers and broker. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |
| API, worker, PostgreSQL, RabbitMQ and three mocks healthy | Interim | API and PostgreSQL passed startup and rebuild. Verify all seven containers, each runnable image and payments through all three billers. [H1 CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49803215132) · [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| At least six modules with public interfaces and tests | Interim | Verify final runtime providers and tests for each module. [Module map](../src/modules/README.md) · [Shared contracts](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/144) |
| At least ten tables and tracked migrations | Verified on merged H1 | H1 has 23 baseline tables and versioned migrations. [H1 PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/143) · [ADR-003](adr/ADR-003-data-ownership.md) |
| At least 20 endpoints documented in OpenAPI | Interim | OpenAPI setup is merged. Count final endpoints and verify request and response fields. [OpenAPI PR](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/146) · [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| ElectroCo v2 and isolated changes | Pending | Link v1/v2 diff, changed files, signing and amount-conversion tests. Verify the other billers on the same revision. [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| Business values come from configuration | Interim | Fees and limits are seeded and versioned. Verify every §4.7 value, including timeout and retry settings. [Seed](../scripts/seed.js) · [H5](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158) · [H6](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159) |
| Simple client | Interim | H7 `37232b7` passed real login, inquiry, payment and owner-only status lookup over HTTP with ElectroCo and PostgreSQL. Rehearse the CLI against the submitted stack. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| Push pipeline lints, builds, tests, reports coverage and builds images | Interim | Both checks passed on `main` at `35c4539` after the registry change. Verify the final pipeline builds and checks the whole stack. [Passing main CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49934159323) · [Registry fix](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/163) |
| Main deploys locally, checks health and supports rollback | Pending | Link the successful deployment and a tested rollback. Confirm the runner is online for the demo and grading. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |
| All eight hard cases | Interim | [HC-01 and HC-02](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/154) and [HC-04 and HC-08](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) have evidence. HC-03 AquaCo refusal and SMS, HC-05 SMS outage, HC-06 duplicate callback and HC-07 settlement discrepancy still need integrated results. |
| Correctness | Interim | HC-01 covers duplicate requests. HC-04 showed one capture and no negative balance. Repeat against the final stack. |
| Performance at 100 payments per second for 60 seconds | Pending | [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) supplies the runner. Record actual throughput, latency, errors and environment once [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) is integrated. |
| Resilience when one biller is down | Pending | HC-02 covers a timeout. Demonstrate another biller completing payments during an outage. [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| Modifiability when adding a biller | Interim | HC-08 passed by adding an adapter and catalog configuration. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| Audit trail for every money movement | Interim | All three wallet movements in HC-04 had audit entries. Record matching and unmatched counts across the final run. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| Domain line coverage above 70% | Interim | H7 `120faca` reported 240 passing tests and 100% line coverage for the configured Money and module `domain/` files. Verify the final coverage scope and link the final run. [H7 Node checks](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49873300250/job/153689045856) · [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| Three complete TDD histories | Interim | The three test-first commits for Payment State, Fees and Fraud failed again in disposable checkouts because their implementation was absent. The completed suites passed 74 tests on H7 `e6f2aa4`. Verify the histories are in the final tag. The notification retry example named in #79 remains pending. [Commit sequences](report/final-draft.md#5-verification-and-results) · [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |

## Functional requirements

Priorities follow [requirements.md](requirements.md). Verify every Must and Should on the submitted revision.

| ID | Priority | Status and evidence |
| --- | --- | --- |
| FR-1 | Must | Verified on merged H2 · Basic registration and empty wallet in the [reviewed changes](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/145). |
| FR-2 | Should | Interim · Verification in [H2](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/145). Verify the higher limit after upgrade. |
| FR-3 | Must | Interim · Separate balances and history in [H3](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/156). |
| FR-4 | Must | Interim · Simulated-card and agent cash tests plus the PostgreSQL lock regression in [H3 deposits](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/157). H7 `37232b7` also verified concurrent payment and top-up through the authenticated API, with reconciled balances and one audit per ledger movement. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| FR-5 | Must | Interim · Append-only ledger in [H1](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/143) and computed balances in [H3](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/156). |
| FR-6 | Must | Interim · [H4](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/160) tests disabling a biller or service after inquiry and preserves replay of existing payments. H7 `37232b7` verified a new payment returned `404 SERVICE_NOT_AVAILABLE` after biller disablement and left the wallet unchanged. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| FR-7 | Must | Interim · Active catalog and required input fields in [H4](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/160). |
| FR-8 | Must | Interim · Bill amount, fee and total in [ElectroCo inquiry](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/150). |
| FR-9 | Must | Interim · HC-04 verified competing wallet debits. H7 `37232b7` completed an authenticated ElectroCo payment using the runtime wallet and checked the ledger and audit. Verify the complete flow through all three billers on the submitted revision. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| FR-10 | Must | Interim · Repeat request returns the original result in [HC-01](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/154). |
| FR-11 | Must | Interim · [State tests](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/148) and [state model](design/05-payment-state.puml). |
| FR-12 | Must | Interim · Hold and release tests in [H3](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/156). Verify the AquaCo refusal and SMS flow. |
| FR-13 | Must | Interim · [Unknown on timeout](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/154) and [re-query logic](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/152). |
| FR-14 | Must | Pending · Duplicate TopUpNet callbacks produce one payment effect. [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) |
| FR-15 | Must | Interim · [ElectroCo integration](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/150). Attach integrated evidence for three mocks and formats. |
| FR-16 | Must | Interim · Fee boundaries and promotion windows in [H5](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158). On H7 `1ccbbfb`, an authenticated payment charged its original EGP 352.50 quote after a promotion started, while a new inquiry showed zero fee. [H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) |
| FR-17 | Should | Interim · An authenticated agent paid for a customer on H7 `e6f2aa4`. Repeating the submission and the biller outcome left one audited EGP 1.00 credit in the agent wallet, linked to the EGP 2.50 fee record. Verified locally on PostgreSQL. [Integration test](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/e6f2aa4/test/integration/authenticated-payment.spec.js) |
| FR-18 | Must | Interim · Single-payment and daily limit refusals in [H6](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159). |
| FR-19 | Should | Interim · H6 `048fbee` verifies that a sixth qualifying attempt triggers the block even when the daily limit supplies the refusal reason. On H7 `e6f2aa4`, PostgreSQL and the authenticated API verified the fifth payment, idempotent replay, the sixth attempt's ten-minute block, rejection during the block, and recovery after moving the stored timestamps past expiry. The policy for which account counts on agent-assisted requests remains open. [Integration test](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/e6f2aa4/test/integration/authenticated-payment.spec.js) |
| FR-20 | Must | Pending · Verify support search, history and wrong-role refusal. [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| FR-21 | Should | Interim · Support blocks and audit in [H2](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/145). Verify blocked customers cannot pay. |
| FR-22 | Must | Pending · SMS and push for both success and failure. [Notifications #58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) · [Broker and worker integration #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| FR-23 | Should | Pending · Three retries, then undelivered. [Notification retries #58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) · [Broker and worker integration #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| FR-24 | Should | Interim · Audited rule versioning in [H5](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158) and [H6](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159). Demonstrate a new value applying without a restart. |
| FR-25 | Must | Interim · [H2 audit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/145) and [HC-04 ledger audit](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161). Verify all money and admin actions. |
| FR-26 | Should | Pending · Capture the daily reconciliation run and mismatch report. [Reconciliation #61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) · [Broker and worker integration #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| FR-27 | Could | Optional · Completed-payment refund approval remains an open decision. A failed payment releases its hold separately. [Requirements](requirements.md) |
| FR-28 | Could | Optional · Daily totals have no release evidence recorded. |

## Documents, demo and submission

| Check | Status | Evidence or remaining check |
| --- | --- | --- |
| Three ADRs comparing at least two options each | Interim | [ADR-003](adr/ADR-003-data-ownership.md) is merged and [ADR-001](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/147) is in review. Attach the accepted ADR-001 and ADR-002, including the Notifications and Reconciliation alternatives. [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) · [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| One-page architecture analysis and one-page deployment comparison | Interim | [Report draft](report/final-draft.md) covers both structures. Add final measured results and comparable cost, scaling and risk assumptions for local deployment, a cloud VM and managed containers. |
| Five complete pattern notes and folder map | Interim | [Draft catalogue](report/final-draft.md#2-pattern-catalogue) and [Command note](patterns/command.md). Add before/after code, prompt, response and critique for each of five patterns. [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| Combined prompt log and AI lessons | Interim | [Phase 2 entries 18–22](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/e2f371e9477d5f597d16d976395c9a5287ccb2ae/docs/prompt-log.md) show three accepted and two fixed. Merge teammate entries in the brief’s format and confirm five new entries and five rejected or corrected suggestions with reasons. |
| Requirements and diagrams agree with final code | Interim | [Requirements](requirements.md) and [payment state diagram](design/05-payment-state.puml) exist. Reconcile final decisions and all diagrams during integration review. |
| One final PDF of 15 pages or fewer | Interim | [Outline](report/final-outline.md) and [report draft](report/final-draft.md) include the roles and required sections. Add final evidence, export the PDF and check page count and links. |
| Eight-minute demo with all three teammates | Interim | [Script](demo.md) covers wallet balances before and after a successful payment, a failed payment’s hold release and SMS, and pipeline deployment. Record and verify signed-out playback. |

- [x] Confirmed the GitHub repository is [private](https://github.com/Ossawy/PayLink_SW_ARCH_Project).
- [ ] Confirm main protection and staff access. Verify instructor approval for any changes to the team.
- [ ] Review the release files and demo for credentials or personal data. Close or explain all remaining issues and PRs.
- [ ] Verify the final tag points to the submitted main commit, its pipeline passes, and the tagged revision contains the report and working demo link. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)
- [ ] Upload the final PDF to the course page, save the receipt and verify staff access.
- [ ] Each teammate rehearses a live change and can explain every file they committed.
