# Beshoy: Phase 2 roadmap

**Role:** Architecture lead. **GitHub:** @Beshoy21. **Deadline:** Friday 18 December 2026.

[Shared roadmap](README.md) · [Hamza](HAMZA.md) · [Ahmed Ali](AHMED-ALI.md) · [Project board](https://github.com/users/Beshoy21/projects/2/views/1)

**On this page:** [A. Start here](#a-start-here) · [B. My roadmap](#b-my-roadmap) · [C. Issue guide](#c-issue-guide) · [D. Dependencies](#d-dependencies) · [E. Daily schedule](#e-daily-schedule) · [F. Handoffs](#f-handoffs) · [G. Final checklist](#g-final-checklist)

## A. Start here

> [!IMPORTANT]
> **Open [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) first.** Write the shared contracts in `src/shared/contracts/`.

| | |
| --- | --- |
| **First branch** | `feature/12-contracts` |
| **Read before coding** | The interfaces, data shapes and events at the end of [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)<br/>`docs/design/05-payment-state.puml` and `docs/design/03-pay-bill-sequence.puml`<br/>The decisions in [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), as soon as the call ends |
| **Do I wait for anyone?** | Only for the 30-minute decisions call that Hamza leads at 09:00. The contracts are plain JavaScript, so you do not need the new packages yet. |
| **Who needs my work first?** | **Hamza and Ahmed Ali** both need the contracts and fakes. They are the main reason that three people can work at the same time. |

**Your first hour, Wednesday 09:00 to 10:00**

- [ ] **09:00 to 09:30:** join the decisions call.
- [ ] **09:30 to 10:00:** write `WalletPort`, `FeesPort`, `FraudPort` and `BillerGateway`. These four affect the most code.
- [ ] Then continue with the other interfaces and the fakes. Open the pull request before 11:00.

**How to work**

1. Update first, then branch:

   ```sh
   git switch main
   git pull
   git switch -c feature/12-contracts
   ```

2. **Before you ask for a review,** merge the latest `main` into your branch. Then run `npm run lint`, `npm run build` and `npm test`. A push after the approval cancels the approval.
3. Write `Part of #12` in the description. Use `Closes #12` only in the last pull request of an issue.
4. Merge with **Create a merge commit**. Never squash or rebase, because that erases the TDD commits we are graded on.
5. Commit with the email that is linked to your own GitHub account. Name the AI tool in the commit message when it wrote more than half of the change.
6. If `main` turns red, everyone helps fix it first.
7. Move your own card on the project board when you start, ask for a review, and finish.

**Reviews:** you review **Hamza**. **Ahmed Ali** reviews you. Answer within 30 minutes during work hours. After 2 hours without an answer, ask the third person.

## B. My roadmap

Work from top to bottom. Solid arrows show your order. Dotted arrows show what you need from teammates.

```mermaid
flowchart TD
  B1a["#12 Contracts and fakes"]
  B1["#12 Skeleton and factory"]
  B2["#38 Payment states and history"]
  B3["#41 Inquiry and ElectroCo"]
  B4["#44 Payment creation"]
  B5["#46 Outcomes and refunds"]
  B6["#66 First real payment"]
  B5b["#46 Re-query"]
  B6b["#66 Hard cases 1 to 3, outage test"]
  B7["#101 Life cycle check and v2"]
  B6c["#66 API and unit tests"]
  BN["#12, #38, #46 ADR-001 and pattern notes"]
  B8["#134 Analysis, patterns, OpenAPI"]
  B8r["#134 Final review"]
  H1a(["#8 Decisions<br/>Hamza"])
  A1a(["#7 Packages<br/>Ahmed Ali"])
  H2(["#21 Accounts, login, audit<br/>Hamza"])
  H1(["#8 Money and tables<br/>Hamza"])
  H3(["#24 Wallet and holds<br/>Hamza"])
  H5(["#31 Fees and commission<br/>Hamza"])
  H6(["#35 Fraud checks<br/>Hamza"])
  H4(["#29 Biller list<br/>Hamza"])
  A2i(["#52 AquaCo payments<br/>Ahmed Ali"])
  A4i(["#58 Real messages, hard case 5<br/>Ahmed Ali"])
  A3i(["#54 TopUpNet payments, hard case 6<br/>Ahmed Ali"])
  A7(["#79 Full Docker system<br/>Ahmed Ali"])
  H7(["#100 Hard cases 4 and 8, money tests, client<br/>Hamza"])
  Ha(["#31, #35, #29 Admin endpoints<br/>Hamza"])
  A5(["#61 Reconciliation<br/>Ahmed Ali"])
  H7b(["#100 Load test and test report<br/>Hamza"])
  HN(["#8, #31, #35 ADR-003 and pattern notes<br/>Hamza"])
  AN(["#72, #52, #58 ADR-002 and pattern notes<br/>Ahmed Ali"])
  A8b(["#108 Clean-clone check<br/>Ahmed Ali"])
  B1a --> B1
  B1 --> B2
  B2 --> B3
  B3 --> B4
  B4 --> B5
  B5 --> B6
  B6 --> B5b
  B5b --> B6b
  B6b --> B7
  B7 --> B6c
  B6c --> BN
  BN --> B8
  B8 --> B8r
  H1a -.-> B1a
  A1a -.-> B1
  H2 -.-> B2
  H1 -.-> B3
  H3 -.-> B6
  H5 -.-> B6
  H6 -.-> B6
  H4 -.-> B6
  A2i -.-> B6b
  A4i -.-> B6b
  A3i -.-> B6b
  A7 -.-> B7
  H7 -.-> B7
  Ha -.-> B6c
  A5 -.-> B6c
  H7b -.-> B8
  HN -.-> B8
  AN -.-> B8
  A8b -.-> B8r
  classDef ready fill:#bbf7d0,stroke:#15803d,color:#052e16
  classDef wait fill:#fef3c7,stroke:#b45309,color:#451a03
  classDef own fill:#f1f5f9,stroke:#475569,color:#0f172a
  classDef par fill:#dbeafe,stroke:#2563eb,color:#172554,stroke-dasharray:6 4
  classDef fin fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef ext fill:#ffffff,stroke:#6b7280,color:#111827,stroke-dasharray:3 3
  classDef crit stroke-width:4px,stroke:#dc2626
  class B1a ready
  class B1,B2,B6,B6b,B7,B6c wait
  class B4,B5,B5b own
  class B3 par
  class BN,B8,B8r fin
  class B1a,B1,B5,B6,B6b,B7,B8r crit
  class H1a,A1a,H2,H1,H3,H5,H6,H4,A2i,A4i,A3i,A7,H7,Ha,A5,H7b,HN,AN,A8b ext
```

| Style | Meaning |
| --- | --- |
| Green | Ready to start now |
| Yellow | Needs something from a teammate to finish |
| Blue, dashed border | Can run beside your teammates' work, using fakes |
| Grey | Needs only your own earlier work |
| Purple | Final integration, documents and submission |
| **Thick red border** | Critical. Others are waiting for it |
| White, rounded | A teammate's work |

**Compared with the project board.** The [board](https://github.com/users/Beshoy21/projects/2/views/1) lists your issues in the same order as this roadmap: #12, #38, #41, #44, #46, #66, #101, #134. [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) is in **Ready**, and the rest are in **Backlog**. I recommend these small changes inside the issues:

| Change | Technical reason |
| --- | --- |
| In [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41), build the inquiry before the ElectroCo adapter | Payment creation in [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) needs a saved quote. The adapter is needed later, for the first real payment. |
| Connect the first three real modules ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) before re-query ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)) | They need outcomes and refunds, not re-query. This unblocks Ahmed Ali sooner. |
| Write the v2 code ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)) on a branch on Thursday evening | Only the tag and the merge need the finished system. |

## C. Issue guide

Tick the boxes in the GitHub issue, so everyone sees the progress. The times are estimates, about **27 hours** of work in total. They assume that you use AI tools and know the topic.

### 1. [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Foundation: shared contracts, app skeleton and biller interface

> **Objective:** Give the team agreed interfaces, simple fakes and module folders, so nobody waits for real code.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 3 points | 3.5 h | Wed 09:30 to Fri 12:30 | **Factory**: chooses the biller adapter from its code |

**Requirements:** FR-15, NFR-4

**Before you start:** from teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The written decisions | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Document | Wed 10:00 |
| The packages pull request | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Partial PR | Wed 10:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The module folders and `/docs` | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) (Hamza), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali) | Wed 12:30 |
| The contracts and fakes | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) (Hamza), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) (Hamza), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) (Hamza), [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) (Hamza), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali) | Wed 11:00 |
| `BillerGateway` and the adapter factory | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali) | Wed 12:30 |
| ADR-001 | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 12:30 |

**Contracts**

- You write every interface in the Reference section of [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), as JSDoc in `src/shared/contracts/`, with one fake each.
- `FeesPort.quote` must return the fee, the rule ID, its version and the promotion ID, because your own tables store them.
- `BillerGateway`: `inquire`, `submitPayment`, `queryStatus`. Outcomes: `Confirmed`, `Refused`, `Accepted`, `Indeterminate`.

**Files and folders:** `src/shared/contracts/`, `src/app.module.js`, `src/main.js`, `src/modules/*/index.js`, `src/shared/errors/`, `src/modules/biller-integration/core/`, `src/modules/biller-integration/electroco/`, `src/modules/biller-integration/aquaco/`, `src/modules/biller-integration/topupnet/`, `docs/adr/ADR-001-architecture-style.md`, `docs/patterns/factory.md`

**Steps, as small pull requests**

**Part 1: contracts**, Wed 09:30 to 11:00, branch `feature/12-contracts`

- [ ] Join Hamza's 30-minute decisions call first.
- [ ] Write the interfaces, data shapes and events. Methods that join a transaction take `tx`.
- [ ] Write one simple fake for each, with a small test.
- [ ] Both teammates approve this pull request. **Merge it before noon. It unblocks everyone.**

**Part 2: app skeleton and factory**, Wed 11:00 to 12:30, branch `feature/12-skeleton-factory`

- [ ] Create every module folder with `domain/`, `application/`, `adapters/` and `index.js`. Register all modules in `app.module.js` once.
- [ ] Add the shared error format, request validation and `/docs`.
- [ ] Add a note in the code: use `@Bind(Body())` and `@Dependencies()`. Parameter decorators build but crash at start.
- [ ] Build the factory with one stub adapter in each biller folder.

**Part 3: ADR-001 and Factory note**, Fri 11:00 to 12:30, branch `feature/12-adr-001-factory-note`

- [ ] Write `ADR-001-architecture-style.md`. Compare the hexagonal modular monolith with at least one other style, and include the downsides.
- [ ] Write the short Factory note last. It is an extra pattern.

**Required tests and acceptance**

- [ ] The app starts with all modules and `/docs` opens
- [ ] A bad request returns the shared error format
- [ ] The factory finds each adapter and refuses an unknown code
- [ ] Each fake has one test
- [ ] Every acceptance box in [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) is ticked

**If you are blocked:** The contracts are plain JavaScript files. Write them while the packages install.

**Done when:** Teammates can import every interface and fake from `main`, and nobody needs to edit `app.module.js` again.

**Next:** [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Payment life cycle, history and lookup (State pattern, TDD)

---

### 2. [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Payment life cycle, history and lookup (State pattern, TDD)

> **Objective:** Allow only the nine official payment transitions, and keep a full history. Your three commits here are graded as TDD evidence.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 3 points | 3.25 h | Wed 13:00 to Fri 10:30 | **State**: one class for each payment state |

**Requirements:** FR-11, FR-20

**Before you start:** your own [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |
| Login tokens and the role guard | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Hamza | Partial PR | Wed 15:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The three state commits on `main` | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) | Wed 15:30 |

**Contracts**

- You build `PaymentQueryPort`: `findForReconciliation(billerId, date)` and `getByReference(reference)`.
- The 8 states and 9 transitions are in `docs/design/05-payment-state.puml`.

**Files and folders:** `src/modules/payment-processing/domain/states/`, `src/modules/payment-processing/domain/`, `src/modules/payment-processing/adapters/`, `src/modules/payment-processing/application/`, `docs/patterns/state.md`

**Steps, as small pull requests**

**Part 1: states**, Wed 13:00 to 15:30, branch `feature/38-states`

- [ ] Commit 1: failing tests for every allowed and forbidden pair.
- [ ] Commit 2: pass them with simple conditionals.
- [ ] Commit 3: refactor to one class for each state.
- [ ] Save the AI prompt and answer for the pattern note.

**Part 2: history**, Wed 15:30 to 16:30, branch `feature/38-history`

- [ ] Build the payment repository. Lock the payment row before you change it.
- [ ] Save each state change in the same transaction, with its reason and order.
- [ ] Build `PaymentQueryPort` for Ahmed Ali.

**Part 3: lookup**, Wed 23:00 to Thu 09:30, branch `feature/38-lookup`

- [ ] Build `GET /payments`, `GET /payments/:reference` and `GET /support/payments/:reference`.
- [ ] Show "still processing" for Unknown. A customer sees only their own payments.

**Part 4: state note**, Fri 10:00 to 10:30, branch `feature/38-state-note`

- [ ] Write `docs/patterns/state.md` in five parts: problem, code before, AI prompt and answer, your critique, final code.

**Required tests and acceptance**

- [ ] All 9 allowed transitions, and every forbidden one
- [ ] One history row for each change, in order
- [ ] Lookup by the owner, another customer, support, and an unknown reference
- [ ] Every acceptance box in [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) is ticked

**If you are blocked:** The states need no database. Write them while Hamza finishes the tables.

**Done when:** An illegal transition throws an error, history is saved, and the three TDD commits are on `main`.

**Next:** [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo v1, its mock, and bill inquiry

---

### 3. [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo v1, its mock, and bill inquiry

> **Objective:** Connect the first biller, and show the customer the amount, fee and total before paying.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 2.75 h | Wed 16:30 to 20:00 | Uses your Factory. The main Adapter example belongs to Ahmed Ali. |

**Requirements:** FR-8, FR-15, BR-09

**Before you start:** your own [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| Jest and ESLint covering `mocks/` and `test/` | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Partial PR | Wed 11:00 |
| The `Money` class | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Partial PR | Wed 10:30 |
| The settings for addresses, timeouts and keys | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Partial PR | Wed 12:30 |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The ElectroCo mock server | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) | Wed 18:00 |

**Contracts**

- `POST /inquiries` takes `{ serviceId, inputs, amount? }` and returns `{ inquiryId, billAmount, serviceFee, totalAmount, customerName?, expiresAt? }`.
- Use the fake `CatalogPort` and `FeesPort` from [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) until Thursday.
- Send ElectroCo only the bill amount, never our fee.

**Files and folders:** `mocks/electroco/`, `src/modules/biller-integration/electroco/`, `src/modules/payment-processing/`

**Steps, as small pull requests**

**Part 1: inquiry**, Wed 16:30 to 17:30, branch `feature/41-inquiry`

- [ ] Do this first. Payment creation in [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) needs a saved quote.
- [ ] Check the required fields, ask the biller, get the fee, and save the quote.
- [ ] For mobile top-up, the customer chooses the amount.

**Part 2: ElectroCo mock**, Wed 17:30 to 18:00, branch `feature/41-electroco-mock`

- [ ] Build the mock in `mocks/electroco/`: meter inquiry, payment, status, and switches for delay, refusal and outage.
- [ ] Tell Ahmed Ali when it is merged. All mocks go in one Docker image in [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79).

**Part 3: ElectroCo adapter**, Wed 19:00 to 20:00, branch `feature/41-electroco-adapter`

- [ ] Build the adapter and its contract tests. No answer in time becomes `Indeterminate`.
- [ ] Keep all ElectroCo names inside its folder. The v2 change in [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) depends on that.

**Required tests and acceptance**

- [ ] 350.00 plus 2.50 gives 352.50 EGP
- [ ] A biller error creates no payment
- [ ] Adapter: success, refusal, timeout and bad data
- [ ] Every acceptance box in [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) is ticked

**If you are blocked:** Build the mock server. It needs nothing from anyone except the test setup.

**Done when:** An inquiry through the API reaches the ElectroCo mock and returns a saved quote.

**Next:** [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) Payment creation, idempotency and agent payments

---

### 4. [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) Payment creation, idempotency and agent payments

> **Objective:** Accept each payment once, check it, and hold the money before any biller is called.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 5.5 points | 2.75 h | Wed 20:00 to Thu 12:30 | None |

**Requirements:** FR-9, FR-10, FR-12, FR-17, FR-18, NFR-1

**Before you start:** your own [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38). Nothing from teammates.

**Deliver to unblock others:** nobody waits for this one.

**Contracts**

- `POST /payments` takes `{ inquiryId }` and the header `Idempotency-Key`.
- The unique key is `(initiated_by_id, idempotency_key)`. Store a fingerprint of the request beside it.
- Use the fake `WalletPort` and `FraudPort` until the real ones are merged.

**Files and folders:** `src/modules/payment-processing/application/`, `src/modules/payment-processing/adapters/`, `src/modules/payment-processing/`

**Steps, as small pull requests**

**Part 1: idempotency**, Wed 20:00 to 21:00, branch `feature/44-idempotency`

- [ ] Same key and same request: return the first result.
- [ ] Same key and different details: return a conflict error.
- [ ] Let the database unique key decide when two requests arrive together.

**Part 2: create payment**, Wed 21:30 to 23:00, branch `feature/44-create-payment`

- [ ] In **one transaction**: save the payment as Initiated, run the fraud check, hold the total, save FundsHeld.
- [ ] Save the payment row before the hold, because `fund_holds` points to it.
- [ ] A fraud or balance problem saves Rejected with its reason. Commit that result, so a velocity block is kept.
- [ ] Pass in `paidToday` (from midnight in Cairo) and `attemptsLast60s`.

**Part 3: agent payment**, Thu 12:00 to 12:30, branch `feature/44-agent-payment`

- [ ] Build `POST /agent/payments`. The customer's wallet pays, and the agent is saved on the payment.
- [ ] Do this after `applyOutcome` in [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46). It is not on the critical path.

**Required tests and acceptance**

- [ ] Two identical requests at the same time create one payment
- [ ] A changed request with the same key is refused
- [ ] Approved, rejected and low balance
- [ ] Only an agent can use the agent endpoint
- [ ] Every acceptance box in [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) is ticked

**If you are blocked:** Everything here works with fakes. You do not need Hamza's real wallet to finish it.

**Done when:** A good request reaches FundsHeld, a bad one reaches Rejected, and a repeat changes nothing.

**Next:** [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Biller dispatch, outcomes, refunds and Unknown re-query (Command pattern)

---

### 5. [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Biller dispatch, outcomes, refunds and Unknown re-query (Command pattern)

> **Objective:** Finish every payment safely, whether the biller confirms, refuses or does not answer.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 7.5 points | 4 h | Thu 09:30 to Fri 11:00 | **Command**: `RequeryPaymentCommand`, saved, delayed and repeated |

**Requirements:** FR-9, FR-11, FR-12, FR-13, FR-17, BR-07, BR-09, BR-10, BR-13

**Before you start:** your own [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44). Nothing from teammates.

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Re-query of Unknown payments | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali) | Thu 16:30 |
| Outcomes, events and automatic refunds | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali) | Thu 12:00 |
| `applyOutcome` | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali) | Thu 12:00 |

**Contracts**

- You build `PaymentOutcomePort.applyOutcome({ paymentReference, outcome, source, evidenceId })`. It returns `{ applied, status, ignoredReason }`.
- Ahmed Ali's callbacks and reconciliation both use it.
- Publish events with `EventPublisher.publish(tx, event)`.

**Files and folders:** `src/modules/payment-processing/application/`, `src/modules/payment-processing/application/commands/`, `docs/patterns/command.md`

**Steps, as small pull requests**

**Part 1: biller call and outcomes**, Thu 09:30 to 12:00, branch `feature/46-biller-call-outcomes`

- [ ] Save SentToBiller, then call the biller with **no transaction open**.
- [ ] In `applyOutcome`, lock the payment first. Ignore and log results for finished payments.
- [ ] Success: capture the hold, record income and commission, publish `payment.completed`.
- [ ] Refusal: save Failed, publish `payment.failed`, then release the full hold and save Refunded.
- [ ] Timeout: save Unknown and keep the hold.
- [ ] **Merge this before re-query.** The first payment and Ahmed Ali need it.

**Part 2: re-query**, Thu 15:30 to 16:30, branch `feature/46-requery`

- [ ] Write failing tests, then a simple version, then the Command. Keep the simple commit.
- [ ] Save three attempts, at 1, 5 and 15 minutes after Unknown. Read the delays from settings.
- [ ] Call `queryStatus` only. Never send the payment again.

**Part 3: command note**, Fri 10:30 to 11:00, branch `feature/46-command-note`

- [ ] Write `docs/patterns/command.md` with the same five parts.

**Required tests and acceptance**

- [ ] Each outcome, and each outcome repeated
- [ ] The release happens once and includes the fee
- [ ] Re-query at 1, 5 and 15 minutes with a fake clock
- [ ] Two workers never run the same attempt
- [ ] Every acceptance box in [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) is ticked

**If you are blocked:** Test with the fake `WalletPort`, `FeesPort` and `EventPublisher`. Only [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) needs the real ones.

**Done when:** Success, refusal and timeout end in the right state with fakes, and repeating any step changes nothing.

**Next:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Integrated payment flow, hard cases 1-3 and API tests

---

### 6. [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Integrated payment flow, hard cases 1-3 and API tests

> **Objective:** Replace the fakes with the real modules and complete the first real payment. This is the most important issue in the project.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 0 points: tests and documents, but real work | 5.25 h | Thu 12:30 to 23:00 | None |

**Requirements:** FR-8 to FR-13, FR-16 to FR-19, FR-25, NFR-1, NFR-3, NFR-6

**Before you start:** your own [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) and [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| Real `hold`, `capture` and `release` | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Hamza | Partial PR | Wed 21:00 |
| `FeesPort.quote`, with promotions | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Interface | Thu 11:00 |
| `commissionFor` and `recordFinancials` | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Interface | Thu 11:00 |
| `WalletPort.creditCommission` | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Hamza | Interface | Wed 22:00 |
| `FraudPort.evaluate` with all four rules | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Hamza | Interface | Thu 14:30 |
| `CatalogPort` and the biller list | [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Hamza | Interface | Thu 15:00 |
| Wallet top-up | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Hamza | Partial PR | Wed 22:00 |
| AquaCo payments working end to end | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) Ahmed Ali | Partial PR | Thu 15:00 |
| SMS and push for real payments | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Ahmed Ali | Partial PR | Thu 15:30 |
| TopUpNet payments working end to end | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) Ahmed Ali | Partial PR | Thu 19:30 |
| The fee admin endpoints | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Partial PR | Thu 16:30 |
| The limit admin endpoints | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Hamza | Partial PR | Thu 17:00 |
| The reconciliation endpoints | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Ahmed Ali | Partial PR | Thu 11:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Payments connected to the real wallet | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Thu 14:30 |
| The first full payment and the tag `monolith-baseline` | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) (Ahmed Ali), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Thu 17:30 |
| Coverage gaps closed in Beshoy's modules | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) | Thu 23:00 |
| Payments connected to real fees | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Thu 15:30 |
| The endpoint test results | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Thu 23:00 |
| The outage test result | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Thu 20:30 |
| The refund path working | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Thu 20:00 |

**Contracts**

- Real `WalletPort`, `FeesPort`, `FraudPort` and `CatalogPort` from Hamza.
- Do not change a contract alone. Fix a difference together with its owner.

**Files and folders:** `src/modules/payment-processing/`, `test/integration/`, `test/hard-cases/hc-01-duplicate-request.spec.js`, `test/hard-cases/hc-02-slow-biller.spec.js`, `test/hard-cases/hc-03-biller-refusal.spec.js`, `test/integration/resilience.spec.js`, `test/api/`, `src/modules/biller-integration/core/`, `src/modules/biller-integration/electroco/`

**Steps, as small pull requests**

**Part 1: real wallet**, Thu 12:30 to 14:30, branch `feature/66-real-wallet`

- [ ] Connect the real wallet. Check that payment, ledger and audit are saved together or not at all.
- [ ] **Merge it alone and tell both teammates.** AquaCo and hard case 4 can then start.

**Part 2: real fees and fraud checks**, Thu 14:30 to 15:30, branch `feature/66-real-fees-fraud`

- [ ] Connect fees and commission, then fraud checks. Run all tests after each one.
- [ ] Check that the quote and the payment use the same fee.

**Part 3: first payment**, Thu 16:30 to 17:30, branch `feature/66-first-payment`

- [ ] Register, top up, inquire and pay an ElectroCo bill through the real API.
- [ ] Check that wallet, ledger and audit totals agree.
- [ ] After the merge, create the tag `monolith-baseline`. Ahmed Ali merges the outbox only after it.

**Part 4: hard cases**, Thu 17:30 to 20:00, branch `feature/66-hard-cases`

- [ ] Write `hc-01`, `hc-02` and `hc-03` in `test/hard-cases/`. Use a short timeout in the test, and try the real 12 seconds once.

**Part 5: outage test**, Thu 20:00 to 20:30, branch `feature/66-outage-test`

- [ ] Write the resilience test: stop one mock and pay through the other two. Repeat for each biller.

**Part 6: API tests**, Thu 22:00 to 23:00, branch `feature/66-api-tests`

- [ ] List all 35 endpoints and their tests. Send each owner their missing ones.
- [ ] Fill the coverage gaps in your own modules.

**Required tests and acceptance**

- [ ] Hard case 1: one charge for a repeated request
- [ ] Hard case 2: Unknown, money held, customer told
- [ ] Hard case 3: Failed, then Refunded, with an SMS
- [ ] One biller down does not stop the others
- [ ] Every endpoint: success, bad input and wrong role
- [ ] Every acceptance box in [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) is ticked

**If you are blocked:** Connect whichever real module is merged and keep fakes for the rest. Write the hard-case tests early, because they can fail until the parts arrive.

**Done when:** A real payment works for success, refusal and timeout, hard cases 1 to 3 are green, and `monolith-baseline` exists.

**Next:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo API v2 change request

---

### 7. [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo API v2 change request

> **Objective:** Support the new ElectroCo API by changing only the ElectroCo folders, and prove it.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 3 points | 3.5 h | Thu 20:30 to Fri 10:00 | Shows the value of the Adapter pattern |

**Requirements:** Brief 2.4 change request, FR-11, NFR-4

**Before you start:** your own [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| AquaCo payments working end to end | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) Ahmed Ali | Partial PR | Thu 15:00 |
| TopUpNet payments working end to end | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) Ahmed Ali | Partial PR | Thu 19:30 |
| All 7 containers running together | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Merge gate | Thu 23:00 |
| Hard case 4 green | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hamza | Merged test | Thu 19:30 |
| Hard case 5 green | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Ahmed Ali | Merged test | Thu 18:00 |
| Hard case 6 green | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) Ahmed Ali | Merged test | Thu 20:00 |
| Hard case 7 green | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Ahmed Ali | Merged test | Thu 17:30 |
| Hard case 8 green | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hamza | Merged test | Thu 19:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The full life cycle check | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Fri 09:00 |
| ElectroCo v2 active on `main` | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (Ahmed Ali) | Fri 10:00 |
| `docs/electroco-v2-change.md` | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 10:00 |

**Contracts**

- `BillerGateway` does not change. The rest of PayLink still sees EGP.
- The brief does not give the new field names or the signing method. Choose them and write them down as your assumption.

**Files and folders:** `test/integration/`, `src/modules/biller-integration/electroco/`, `mocks/electroco/`, `docs/electroco-v2-change.md`

**Steps, as small pull requests**

**Part 1: life cycle check**, Fri 08:30 to 09:00, branch `feature/101-life-cycle-check`

- [ ] Run every path on the full Compose system: completed, rejected, refunded, and Unknown then settled.
- [ ] Check that all 8 states and 9 transitions were seen.

**Part 2: ElectroCo v2**, Thu 20:30 to Fri 10:00, branch `feature/101-v2`

- [ ] Write the v2 code on its branch on **Thursday evening**. Do not merge it yet.
- [ ] Map the new names, convert EGP to piasters (350.00 becomes 35000), and sign each request.
- [ ] When all 8 hard cases and the life cycle check are green, create the tag `pre-electroco-v2` and ask for a merge freeze.
- [ ] Make v2 the default inside the ElectroCo folder, run all tests, and merge. Create the tag `electroco-v2` and end the freeze.

**Part 3: v2 proof**, Fri 10:00, branch `feature/101-v2-proof`

- [ ] Run `git diff --stat pre-electroco-v2 electroco-v2`. Only `src/modules/biller-integration/electroco/` and `mocks/electroco/` may appear.
- [ ] Save the output and the explanation in `docs/electroco-v2-change.md`.

**Required tests and acceptance**

- [ ] Contract tests for v2 names, amounts and signatures
- [ ] A changed or unsigned request is refused
- [ ] All 8 hard cases still pass
- [ ] AquaCo and TopUpNet still work
- [ ] Every acceptance box in [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) is ticked

**If you are blocked:** Write the v2 adapter and mock on your branch. Only the tag and the merge need the rest of the system.

**Done when:** Both tags exist, the diff shows only ElectroCo folders, and all three billers work.

**Next:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Architecture analysis, pattern table, OpenAPI and final review

---

### 8. [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Architecture analysis, pattern table, OpenAPI and final review

> **Objective:** Finish the architecture documents and confirm that the three parts work as one system.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 0 points: tests and documents, but real work | 2 h | Fri 11:30 to 15:00 | You check all pattern notes and build the pattern-to-folder table |

**Requirements:** NFR-2, NFR-3, NFR-4, Brief 3.4 API documentation

**Before you start:** your own [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The Strategy note | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Document | Thu 22:00 |
| The Chain of Responsibility note | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Hamza | Document | Thu 22:30 |
| The Adapter note | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) Ahmed Ali | Document | Fri 11:00 |
| The Observer note | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Ahmed Ali | Document | Fri 11:00 |
| All 7 containers running together | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Merge gate | Thu 23:00 |
| The load test result | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hamza | Result | Fri 10:30 |
| The clean-clone result | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Result | Fri 10:30 |
| Diagrams that match the code | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Document | Fri 11:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Beshoy's prompt log | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 14:30 |
| The one-page quality analysis | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 12:00 |
| The pattern table and checked notes | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 14:30 |
| The final review result | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 15:00 |

**Contracts**

- All 35 endpoints show their fields and errors in `/docs`.
- Modules use only each other's `index.js`.

**Files and folders:** `docs/patterns/README.md`, `docs/architecture-quality.md`, `src/modules/*/adapters/`, `docs/openapi.json`, `docs/prompt-log/beshoy.md`

**Steps, as small pull requests**

**Part 1: quality analysis**, Fri 11:30 to 12:00, branch `feature/134-quality-analysis`

- [ ] Write one page on performance, availability and modifiability. Support each with a real result: load test, outage test, hard case 8.

**Part 2: OpenAPI**, Fri 12:00 to 12:30, branch `feature/134-openapi`

- [ ] Check request, response and errors for every endpoint. JavaScript has no types, so missing `@ApiProperty` fields appear empty.
- [ ] Export `docs/openapi.json`.

**Part 3: pattern table and prompt log**, Fri 12:30 to 14:30, branch `feature/134-patterns-prompt-log`

- [ ] List each pattern, its folder, owner and reason in `docs/patterns/README.md`. Send weak critiques back to their owner.
- [ ] Finish your prompt log: at least 4 entries, 2 of them fixed or rejected. You have none from Phase 1.

**Part 4: final review**, Fri 14:30 to 15:00, branch `feature/134-final-review`

- [ ] Run all tests on `main` and pay once through each biller.
- [ ] Look for private imports between modules, unfinished code and secrets. Then tell Hamza the system is ready.

**Required tests and acceptance**

- [ ] Try one request from each module in `/docs`
- [ ] Every folder and link in the pattern table opens
- [ ] CI on `main` is green
- [ ] Every acceptance box in [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) is ticked

**If you are blocked:** Write the parts of the quality analysis that need no numbers, and read the pattern notes that are ready.

**Done when:** Hamza has the analysis, pattern table and review result, and no known problem is hidden.

**Next:** you have finished your main issues. Help with the final tag and the submission.

## D. Dependencies

**You rarely need a whole issue.** An **interface**, **migration** or **partial PR** is enough to continue, even while its issue stays open. Only a **merge gate** or **release gate** means that you must really wait.

| My task | Waiting for | Teammate | Required deliverable | What I can do meanwhile | Who I unblock |
| --- | --- | --- | --- | --- | --- |
| [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Document:** The written decisions | Write the interfaces that the decisions do not affect | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) (Hamza), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) (Hamza), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) (Hamza), [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) (Hamza), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) (more) | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) | Ahmed Ali | **Partial PR:** The packages pull request | Work on files that need no new package: SQL, contracts, decisions | Same as above |
| [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Migration:** The migrations for your tables | Write the domain rules with data in memory | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) |
| [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) (more) | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) | Hamza | **Partial PR:** Login tokens and the role guard | Build the endpoint and add the guard last | Same as above |
| [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) | Ahmed Ali | **Partial PR:** Jest and ESLint covering `mocks/` and `test/`<br/>**Partial PR:** The settings for addresses, timeouts and keys | Write the mock. Run its tests later<br/>Pass test values directly to the adapter | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) |
| [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (more) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Partial PR:** The `Money` class<br/>**Migration:** The migrations for your tables | Write contract tests with amounts as strings<br/>Write the domain rules with data in memory | Same as above |
| [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) | Only your own [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) | - | - | Start when your own earlier work is merged | Nobody |
| [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) | Only your own [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) | - | - | Start when your own earlier work is merged | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali) |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) | Hamza | **Partial PR:** Real `hold`, `capture` and `release`<br/>**Interface:** `WalletPort.creditCommission`<br/>**Partial PR:** Wallet top-up | Use the fake `WalletPort`<br/>Connect normal payments first<br/>Add test money with a seed entry | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) (Ahmed Ali), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | Hamza | **Interface:** `FeesPort.quote`, with promotions<br/>**Interface:** `commissionFor` and `recordFinancials`<br/>**Partial PR:** The fee admin endpoints | Use the fake `FeesPort`<br/>Test the other endpoints | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) | Hamza | **Interface:** `FraudPort.evaluate` with all four rules<br/>**Partial PR:** The limit admin endpoints | Use the fake `FraudPort`<br/>Test the other endpoints | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) | Hamza | **Interface:** `CatalogPort` and the biller list | Use the fake `CatalogPort` | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) | Ahmed Ali | **Partial PR:** AquaCo payments working end to end | Write the test now and let it fail | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) | Ahmed Ali | **Partial PR:** SMS and push for real payments | Check the states and balance first | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) | Ahmed Ali | **Partial PR:** TopUpNet payments working end to end | Test the other two billers | Same as above |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (more) | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) | Ahmed Ali | **Partial PR:** The reconciliation endpoints | Test the other endpoints | Same as above |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) | Ahmed Ali | **Partial PR:** AquaCo payments working end to end | Write the test now and let it fail | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (Ahmed Ali), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (more) | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) | Ahmed Ali | **Partial PR:** TopUpNet payments working end to end<br/>**Merged test:** Hard case 6 green | Test the other two billers<br/>Write the v2 code on a branch | Same as above |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (more) | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | Ahmed Ali | **Merge gate:** All 7 containers running together | Test against the API, database and mocks you already have | Same as above |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (more) | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) | Hamza | **Merged test:** Hard case 4 green<br/>**Merged test:** Hard case 8 green | Write the v2 code on a branch | Same as above |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (more) | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) | Ahmed Ali | **Merged test:** Hard case 5 green | Write the v2 code on a branch | Same as above |
| [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (more) | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) | Ahmed Ali | **Merged test:** Hard case 7 green | Write the v2 code on a branch | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | Hamza | **Document:** The Strategy note | Review the notes that are ready | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) | Hamza | **Document:** The Chain of Responsibility note | Review the notes that are ready | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) | Ahmed Ali | **Document:** The Adapter note | Review the notes that are ready | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) | Ahmed Ali | **Document:** The Observer note | Review the notes that are ready | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | Ahmed Ali | **Merge gate:** All 7 containers running together | Test against the API, database and mocks you already have | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) | Hamza | **Result:** The load test result | Write the availability and modifiability parts | Same as above |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (more) | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | Ahmed Ali | **Result:** The clean-clone result<br/>**Document:** Diagrams that match the code | Check module imports, secrets and unfinished code<br/>Review the code first | Same as above |

## E. Daily schedule

The times come from the real dependencies. Review time is included: about 15 minutes in most half-days. **Tell the group when you are more than 1 hour late.**

| When | Work on, in this order | Merged by the end | Checkpoint |
| --- | --- | --- | --- |
| **Wed 16**, morning<br/>09:00 to 13:00 | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) contracts<br/>[#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) app skeleton and factory<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) states<br/>Join the decisions call at 09:00 | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) contracts<br/>[#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) app skeleton and factory | None |
| **Wed 16**, afternoon<br/>14:00 to 18:00 | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) states<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) history<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) inquiry<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo mock | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) states<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) history<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) inquiry<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo mock | **C1** Foundation merged (14:30) |
| **Wed 16**, evening<br/>19:00 to 23:00 | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo adapter<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) idempotency<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) create payment<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) lookup<br/>30 min buffer | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo adapter<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) idempotency<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) create payment | **C2** Modules work alone (23:00) |
| **Thu 17**, morning<br/>09:00 to 13:00 | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) lookup<br/>[#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) biller call and outcomes<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) agent payment<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) real wallet | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) lookup<br/>[#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) agent payment<br/>[#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) biller call and outcomes | None |
| **Thu 17**, afternoon<br/>14:00 to 18:00 | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) real wallet<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) real fees and fraud checks<br/>[#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) re-query<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) first payment<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) hard cases | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) re-query<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) real wallet<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) real fees and fraud checks<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) first payment | **C3** First real payment (17:30) |
| **Thu 17**, evening<br/>19:00 to 23:00 | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) hard cases<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) outage test<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo v2<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) API tests<br/>Write the v2 code on its branch | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) hard cases<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) outage test<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) API tests | **C4** All 8 hard cases green (20:00)<br/>**C5** Full system runs (23:00) |
| **Fri 18**, morning<br/>08:00 to 13:00 | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) life cycle check<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo v2<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) v2 proof<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) state note<br/>[#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) command note<br/>[#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) ADR-001 and Factory note<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) quality analysis<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) OpenAPI<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) pattern table and prompt log | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) ADR-001 and Factory note<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) state note<br/>[#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) command note<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) life cycle check<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo v2<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) v2 proof<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) quality analysis<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) OpenAPI | **C6** ElectroCo v2 merged (10:00)<br/>**C7** Demo recorded (11:30) |
| **Fri 18**, afternoon<br/>14:00 to 18:00 | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) pattern table and prompt log<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) final review<br/>1 hour buffer: fix review findings, read the report | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) pattern table and prompt log<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) final review | **C8** Final tag (17:00)<br/>**C9** Submitted (17:30) |

**If you fall behind, in this order**

1. **Protect the first real payment.** If it does not work by Thursday 17:30, all three of you work on it until it does.
2. Move agent payments, payment lookup and pattern notes to the end.
3. Connect real modules one at a time. Keep a fake for anything that is late.
4. Skip [#140](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/140) completely. Never cut hard cases 1 to 3, re-query or ElectroCo v2.

**From Saturday 19 December:** Practise adding a new biller with a test in 20 minutes. Then swap: try a fee rule and a new notification channel.

## F. Handoffs

Send a message when the pull request is **merged**, not when it is opened. Start it with the issue number.

| When this is merged | Planned | Tell, and what they can continue |
| --- | --- | --- |
| The contracts and fakes ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Wed 11:00 | **Hamza:** [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29)<br/>**Ahmed Ali:** [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) |
| The module folders and `/docs` ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Wed 12:30 | **Hamza:** [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)<br/>**Ahmed Ali:** [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) |
| `BillerGateway` and the adapter factory ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Wed 12:30 | **Ahmed Ali:** [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) |
| The three state commits on `main` ([#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38)) | Wed 15:30 | **Ahmed Ali:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| The ElectroCo mock server ([#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41)) | Wed 18:00 | **Ahmed Ali:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| Outcomes, events and automatic refunds ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)) | Thu 12:00 | **Ahmed Ali:** [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) |
| `applyOutcome` ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)) | Thu 12:00 | **Ahmed Ali:** [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) |
| Payments connected to the real wallet ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 14:30 | **Ahmed Ali:** [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)<br/>**Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| Payments connected to real fees ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 15:30 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| Re-query of Unknown payments ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)) | Thu 16:30 | **Ahmed Ali:** [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) |
| The first full payment and the tag `monolith-baseline` ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 17:30 | **Ahmed Ali:** [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)<br/>**Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| The refund path working ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 20:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The outage test result ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 20:30 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| Coverage gaps closed in Beshoy's modules ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 23:00 | **Ahmed Ali:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| The endpoint test results ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Thu 23:00 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| The full life cycle check ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)) | Fri 09:00 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| ElectroCo v2 active on `main` ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)) | Fri 10:00 | **Ahmed Ali:** [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |
| `docs/electroco-v2-change.md` ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)) | Fri 10:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The one-page quality analysis ([#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)) | Fri 12:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| ADR-001 ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Fri 12:30 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| Beshoy's prompt log ([#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)) | Fri 14:30 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The pattern table and checked notes ([#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)) | Fri 14:30 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The final review result ([#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)) | Fri 15:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |

**Example messages for the most important handoffs**

> **To Hamza and Ahmed Ali:** Contracts and fakes are on `main` ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)). Import from `src/shared/contracts/`. Tell me before you need a change.

> **To Hamza and Ahmed Ali:** All module folders are registered ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)). Work only in your own folders. Use `@Bind()` and `@Dependencies()`.

> **To Ahmed Ali:** `BillerGateway` and the factory are on `main` ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)). You can finish the AquaCo and TopUpNet adapters.

> **To Ahmed Ali:** The ElectroCo mock is in `mocks/electroco/` ([#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41)). Add it to the mock image.

> **To Ahmed Ali:** Payments now publish completed and failed events and refund failures ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)). Connect Notifications.

> **To Ahmed Ali:** `applyOutcome` is on `main` ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)). Use it for callbacks and reconciliation.

> **To Ahmed Ali and Hamza:** Payments use the real wallet ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)). Hamza: hard case 4. Ahmed Ali: AquaCo.

> **To Ahmed Ali:** Re-query is on `main` ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)). You can test a missing TopUpNet callback.

> **To Ahmed Ali and Hamza:** The first full payment works, and `monolith-baseline` is tagged ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)). Ahmed Ali, you can merge the outbox. Hamza: hard case 8 and the client.

> **To Hamza:** The full life cycle passed ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)). Run the load test now. **Merge freeze starts. Only v2 goes in.**

> **To Ahmed Ali:** ElectroCo v2 is on `main` and tagged ([#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)). **The freeze is over.** Start the clean-clone check.

> **To Hamza:** Final review passed ([#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)). You can finish the grading checklist.

**If you are blocked for more than 30 minutes,** write: what you need, from which issue, and what you are doing meanwhile.

## G. Final checklist

**Implementation**

- [ ] [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Foundation: shared contracts, app skeleton and biller interface
- [ ] [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Payment life cycle, history and lookup (State pattern, TDD)
- [ ] [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo v1, its mock, and bill inquiry
- [ ] [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) Payment creation, idempotency and agent payments
- [ ] [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Biller dispatch, outcomes, refunds and Unknown re-query (Command pattern)
- [ ] [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Integrated payment flow, hard cases 1-3 and API tests
- [ ] [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo API v2 change request
- [ ] [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Architecture analysis, pattern table, OpenAPI and final review

**Tests**

- [ ] Unit tests for your modules, with their `domain` and `application` code above 70%
- [ ] Integration tests against the API and a real PostgreSQL database
- [ ] Hard cases 1, 2 and 3 green in CI

**Patterns, ADR and AI log**

- [ ] Notes for State, Command and Factory: problem, code before, AI prompt and answer, critique, final code
- [ ] ADR-001, architecture style, with at least 2 options compared
- [ ] TDD feature: Payment life cycle, with three commits in the right order on `main`
- [ ] Prompt log: at least 4 entries, 2 of them fixed or rejected, in `docs/prompt-log/beshoy.md`. You have no Phase 1 entries, so write each one when it happens

**Evidence for your grade**

- [ ] Links to the three payment state commits
- [ ] Hard cases 1, 2 and 3 green in CI
- [ ] The `git diff --stat` output for ElectroCo v2
- [ ] The tags `monolith-baseline`, `pre-electroco-v2` and `electroco-v2`
- [ ] Your commits come from your own GitHub account

**Pull requests and reviews**

- [ ] All your pull requests are merged or explained
- [ ] You reviewed the pull requests from Hamza
- [ ] The contracts in [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) have approval from all of you

**Report and demo**

- [ ] Architecture overview
- [ ] Pattern catalogue with the pattern-to-folder table
- [ ] One-page quality analysis
- [ ] ElectroCo v2: files changed and proof
- [ ] Demo: Show a paid bill with its balances, and a failed payment that is refunded

**Individual discussion (10 points, from 19 December)**

- [ ] You can start the project and find each module
- [ ] You can explain every file you committed, and all three ADRs
- [ ] Practise adding a new biller with a test in 20 minutes. Then swap: try a fee rule and a new notification channel.

[Back to the shared roadmap](README.md)
