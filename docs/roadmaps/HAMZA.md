# Hamza: Phase 2 roadmap

**Role:** Requirements and Product lead. **GitHub:** @Ossawy. **Deadline:** Friday 18 December 2026.

[Shared roadmap](README.md) · [Beshoy](BESHOY.md) · [Ahmed Ali](AHMED-ALI.md) · [Project board](https://github.com/users/Beshoy21/projects/2/views/1)

**On this page:** [A. Start here](#a-start-here) · [B. My roadmap](#b-my-roadmap) · [C. Issue guide](#c-issue-guide) · [D. Dependencies](#d-dependencies) · [E. Daily schedule](#e-daily-schedule) · [F. Handoffs](#f-handoffs) · [G. Final checklist](#g-final-checklist)

## A. Start here

> [!IMPORTANT]
> **Open [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) first.** Lead the decisions call, then write the Money tests.

| | |
| --- | --- |
| **First branch** | `feature/8-decisions` |
| **Read before coding** | The "Decisions to confirm" and "Fixed business values" sections at the end of [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>`docs/requirements.md`, section 9<br/>`docs/design/06-database-er.puml`, because you turn it into SQL |
| **Do I wait for anyone?** | No. The decisions need nobody's work. The `Money` class needs Ahmed Ali's packages, which should arrive at about 10:30. Write its tests and the table SQL until then. |
| **Who needs my work first?** | **Beshoy** needs the decisions for the contracts. Then **both teammates** need your tables. |

**Your first hour, Wednesday 09:00 to 10:00**

- [ ] **09:00 to 09:30:** settle every decision in a call with both teammates.
- [ ] **09:30 to 09:40:** turn off squash merging in the repository settings, and ask the TA for the deadline hour.
- [ ] **09:40 to 10:00:** merge the decisions, and write the first failing Money tests.

**How to work**

1. Update first, then branch:

   ```sh
   git switch main
   git pull
   git switch -c feature/8-decisions
   ```

2. **Before you ask for a review,** merge the latest `main` into your branch. Then run `npm run lint`, `npm run build` and `npm test`. A push after the approval cancels the approval.
3. Write `Part of #8` in the description. Use `Closes #8` only in the last pull request of an issue.
4. Merge with **Create a merge commit**. Never squash or rebase, because that erases the TDD commits we are graded on.
5. Commit with the email that is linked to your own GitHub account. Name the AI tool in the commit message when it wrote more than half of the change.
6. If `main` turns red, everyone helps fix it first.
7. Move your own card on the project board when you start, ask for a review, and finish.

**Reviews:** you review **Ahmed Ali**. **Beshoy** reviews you. Answer within 30 minutes during work hours. After 2 hours without an answer, ask the third person.

## B. My roadmap

Work from top to bottom. Solid arrows show your order. Dotted arrows show what you need from teammates.

```mermaid
flowchart TD
  H1a["#8 Decisions"]
  H1["#8 Money and tables"]
  H2["#21 Accounts, login, audit"]
  H3["#24 Wallet and holds"]
  H5["#31 Fees and commission"]
  H6["#35 Fraud checks"]
  H4["#29 Biller list"]
  H7["#100 Hard cases 4 and 8, money tests, client"]
  Ha["#31, #35, #29 Admin endpoints"]
  HN["#8, #31, #35 ADR-003 and pattern notes"]
  H8a["#132 README"]
  H7b["#100 Load test and test report"]
  H8b["#132 Report, demo, checklist"]
  H8c["#132 Submit"]
  A1(["#7 Tests, settings, PostgreSQL<br/>Ahmed Ali"])
  B1(["#12 Skeleton and factory<br/>Beshoy"])
  B1a(["#12 Contracts and fakes<br/>Beshoy"])
  B6(["#66 First real payment<br/>Beshoy"])
  A7(["#79 Full Docker system<br/>Ahmed Ali"])
  B7(["#101 Life cycle check and v2<br/>Beshoy"])
  A7c(["#79 Final coverage, TDD links<br/>Ahmed Ali"])
  B8r(["#134 Final review<br/>Beshoy"])
  A8c(["#108 Final tag<br/>Ahmed Ali"])
  H1a --> H1
  H1 --> H2
  H2 --> H3
  H3 --> H5
  H5 --> H6
  H6 --> H4
  H4 --> H7
  H7 --> Ha
  Ha --> HN
  HN --> H8a
  H8a --> H7b
  H7b --> H8b
  H8b --> H8c
  A1 -.-> H1
  B1 -.-> H2
  B1a -.-> H5
  B1a -.-> H4
  B6 -.-> H7
  A7 -.-> H8a
  B7 -.-> H7b
  A7c -.-> H7b
  B8r -.-> H8b
  A8c -.-> H8c
  classDef ready fill:#bbf7d0,stroke:#15803d,color:#052e16
  classDef wait fill:#fef3c7,stroke:#b45309,color:#451a03
  classDef own fill:#f1f5f9,stroke:#475569,color:#0f172a
  classDef par fill:#dbeafe,stroke:#2563eb,color:#172554,stroke-dasharray:6 4
  classDef fin fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef ext fill:#ffffff,stroke:#6b7280,color:#111827,stroke-dasharray:3 3
  classDef crit stroke-width:4px,stroke:#dc2626
  class H1a ready
  class H1,H2,H7 wait
  class H3 own
  class H5,H6,H4,Ha par
  class HN,H8a,H7b,H8b,H8c fin
  class H1a,H1,H2,H3,H7,H8b,H8c crit
  class A1,B1,B1a,B6,A7,B7,A7c,B8r,A8c ext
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

**Compared with the project board.** The [board](https://github.com/users/Beshoy21/projects/2/views/1) lists your issues in the same order as this roadmap: #8, #21, #24, #31, #35, #29, #100, #132. [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) is in **Ready**, and the rest are in **Backlog**. I recommend these small changes inside the issues:

| Change | Technical reason |
| --- | --- |
| Split [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) and [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29): the parts Beshoy needs first, the admin endpoints later | The first payment needs fee quotes, fraud rules and the biller list. It does not need the admin endpoints. |
| Move the last part of [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) (verify and block) after fees | Only your own velocity rule needs it. |

## C. Issue guide

Tick the boxes in the GitHub issue, so everyone sees the progress. The times are estimates, about **27 hours** of work in total. They assume that you use AI tools and know the topic.

### 1. [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Foundation: decisions, Money and database

> **Objective:** Agree on the open rules, then give the team exact money, a database connection and all 23 tables. Almost every other issue uses something from here.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 3 points | 4.5 h | Wed 09:00 to Thu 21:30 | None |

**Requirements:** FR-5, FR-24, BR-01 to BR-12, BR-14, NFR-1

**Before you start:** from teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The packages pull request | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Partial PR | Wed 10:30 |
| Database access for tests, locally and in CI | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Partial PR | Wed 12:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The written decisions | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) (Beshoy) | Wed 10:00 |
| The migrations for your tables | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) (Beshoy), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) (Ahmed Ali) | Wed 13:00 |
| The `Money` class | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali) | Wed 10:30 |

**Contracts**

- `Money`: immutable, created from strings such as `"350.00"`, stored as `NUMERIC(18,2)`.
- `TransactionRunner.run(async (tx) => ...)`: commits, or rolls everything back on an error.
- Table ownership: only the owning module writes to its tables.

**Files and folders:** `docs/requirements.md`, `src/shared/money/`, `src/shared/database/`, `migrations/`, `scripts/seed.js`, `docs/adr/ADR-003-data-ownership.md`

**Steps, as small pull requests**

**Part 1: decisions**, Wed 09:00 to 10:00, branch `feature/8-decisions`

- [ ] Lead a 30-minute call. Open the "Decisions to confirm" section in [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) and settle every row.
- [ ] Write each answer in `docs/requirements.md`, section 9. Remove the FR-27 contradiction.
- [ ] In the repository settings, allow merge commits and **turn off squash merging**. Only you are an admin.
- [ ] Ask the TA for the exact deadline hour and write it as a comment on [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8).
- [ ] Get approval from both teammates, then merge. Beshoy needs this for the contracts.

**Part 2: money**, Wed 10:00 to 10:30, branch `feature/8-money`

- [ ] Write failing tests first: `0.10 + 0.20` is `0.30`, half-up rounding, and a JavaScript number is refused.
- [ ] Wrap `decimal.js` in an immutable `Money` class with add, subtract, multiply and compare.
- [ ] Merge it alone. Two adapters and Reconciliation wait for it.

**Part 3: tables**, Wed 10:30 to 13:00, branch `feature/8-tables`

- [ ] Write the SQL from `docs/design/06-database-er.puml` while Ahmed Ali finishes the database test setup.
- [ ] Build the connection pool and `TransactionRunner`. Test commit and rollback.
- [ ] Create your 13 tables, then the 10 for Beshoy and Ahmed Ali. Add foreign keys between modules last.
- [ ] Make `outbox_events.payment_id` optional, because reconciliation events have no payment.
- [ ] Run migrations only when the API starts, not in the worker.
- [ ] Ask Beshoy and Ahmed Ali to check their own tables in the pull request.

**Part 4: seed data**, Wed 13:00 to 14:30, branch `feature/8-seed-data`

- [ ] Add 3 billers, their services, the fee and limit values, and one user per role.
- [ ] Running the seed twice must not create duplicates.

**Part 5: ADR-003**, Thu 21:30, branch `feature/8-adr-003`

- [ ] Write `docs/adr/ADR-003-data-ownership.md`. Compare module ownership in one database with at least one other option, and list the owner of all 23 tables.

**Required tests and acceptance**

- [ ] Money: arithmetic, rounding, invalid input
- [ ] A failed transaction leaves no data behind
- [ ] Migrations create all 23 tables on an empty database
- [ ] The unique keys refuse a duplicate idempotency key, event and notification
- [ ] Seeding twice creates no duplicates
- [ ] Every acceptance box in [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) is ticked

**If you are blocked:** Write the migration SQL and the seed values. Both need only the ER diagram. Then write the Money tests.

**Done when:** All 23 tables exist on `main`, seed data loads, and both teammates can run the integration tests.

**Next:** [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Accounts, login, roles and audit log

---

### 2. [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Accounts, login, roles and audit log

> **Objective:** Let people register and log in, allow each role only its own actions, and record every important action.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 5 points | 3 h | Wed 14:30 to Thu 11:30 | None |

**Requirements:** FR-1, FR-2, FR-21, FR-25, NFR-5

**Before you start:** your own [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The module folders and `/docs` | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Partial PR | Wed 12:30 |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Login tokens and the role guard | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) (Beshoy), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali) | Wed 15:30 |
| `AccountsPort.getContact` | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali) | Wed 17:00 |

**Contracts**

- You build `AccountsPort`: `getAccount(tx, id, { lock })`, `getContact(id)`, `blockTemporarily(tx, id, until, reason)`.
- You build `AuditPort.record(tx, data)`, which joins the caller's transaction.
- You build the role guard that every protected endpoint uses.

**Files and folders:** `src/shared/auth/`, `src/modules/accounts-wallet/`, `src/modules/audit/`

**Steps, as small pull requests**

**Part 1: login and roles**, Wed 14:30 to 15:30, branch `feature/21-auth`

- [ ] Hash passwords, and create and check signed login tokens.
- [ ] Build the role guard. Use `@Bind()` and `@Dependencies()`, because `go(@Body() dto)` builds but crashes at start.
- [ ] Merge this first. Beshoy and Ahmed Ali need the guard.

**Part 2: accounts and audit**, Wed 15:30 to 17:00, branch `feature/21-accounts-audit`

- [ ] Build `POST /auth/register` and `POST /auth/login`. Create the user and the wallet in one transaction.
- [ ] Build `getAccount` and `getContact`.
- [ ] Build `AuditPort.record` and `GET /admin/audit-logs`. Offer no way to change or delete a record.

**Part 3: verify and block accounts**, Thu 11:00 to 11:30, branch `feature/21-verify-block`

- [ ] Do this **after the wallet and fees**. Nobody else waits for it except your own velocity rule.
- [ ] Build `GET /accounts/me`, the verify endpoint, and the block and unblock endpoints.
- [ ] Keep manual and temporary blocks separate, and audit every change.

**Required tests and acceptance**

- [ ] Register: valid, duplicate and invalid
- [ ] No token returns 401 and the wrong role returns 403
- [ ] A rolled-back action leaves no audit record
- [ ] Blocking rules, with both kinds of block active
- [ ] Every acceptance box in [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) is ticked

**If you are blocked:** If the module folders are late, write the password, token and blocking rules as plain functions with unit tests.

**Done when:** A new customer can register and log in, each role is limited, and every admin action has an audit record.

**Next:** [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Wallet, ledger, holds and releases

---

### 3. [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Wallet, ledger, holds and releases

> **Objective:** Keep customer money correct. Balances come from the ledger, holds reserve money, and no balance can go below zero.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 6 points | 3.75 h | Wed 17:00 to 22:00 | None |

**Requirements:** FR-3, FR-4, FR-5, FR-12, BR-07, BR-12, BR-13, NFR-1, NFR-5

**Before you start:** your own [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21). Nothing from teammates.

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Real `hold`, `capture` and `release` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Wed 21:00 |
| `WalletPort.creditCommission` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Wed 22:00 |
| Wallet top-up | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Wed 22:00 |

**Contracts**

- You build `WalletPort`: `hold`, `capture`, `release`, `creditCommission`. Each takes `(tx, { paymentId, walletId, amount, reason })`.
- Every method writes one ledger row and one audit row in the caller's transaction.
- Review payment, wallet and audit SQL together. Trace the account, payment and wallet locks in acquisition order and include the customer lock taken by the audit actor foreign key. Payment checks for one account must still serialize while a concurrent top-up can write its audit record.

**Files and folders:** `src/modules/accounts-wallet/`

**Steps, as small pull requests**

**Part 1: ledger and holds**, Wed 17:00 to 20:00, branch `feature/24-ledger-holds`

- [ ] Write ledger entries with a unique `operation_key`. Balances are the sums of `available_delta` and `held_delta`.
- [ ] Build `GET /wallet` and `GET /wallet/transactions`.
- [ ] In `hold`, lock the wallet row with `SELECT ... FOR UPDATE` **before** you read the balance.
- [ ] Test data needs a payment row, because `fund_holds.payment_id` is a required foreign key.

**Part 2: capture and release**, Wed 20:00 to 21:00, branch `feature/24-capture-release`

- [ ] Build `capture` and `release`. A hold can end only once, and repeating a call changes nothing.
- [ ] Release the full amount, including the fee.
- [ ] **Merge this on Wednesday night.** Beshoy connects the real wallet on Thursday.

**Part 3: top-up and commission**, Wed 21:00 to 22:00, branch `feature/24-topup-commission`

- [ ] Build the simulated card top-up and the agent cash deposit.
- [ ] Build `creditCommission`, at most once for each payment.

**Required tests and acceptance**

- [ ] Balance equals the sum of ledger entries after mixed movements
- [ ] Ten holds at the same time never make a balance negative
- [ ] Capture and release at the same time: only one wins
- [ ] A repeated commission credit changes nothing
- [ ] On PostgreSQL, run a same-customer top-up while a payment holds the account lock. Verify the top-up and payment hold both commit, the available and held balances reconcile, and each movement is recorded once in the ledger and audit log. [Regression and fix](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/0aacca8cb40dfeb936c0b5923c3ddb2a2752d149)
- [ ] Every acceptance box in [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) is ticked

**If you are blocked:** You depend only on your own [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) and [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21). If the audit log is not ready, use the fake `AuditPort` from [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12).

**Done when:** Hold, capture, release, top-up and commission are on `main`, and the concurrency test passes repeatedly.

**Next:** [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Fees, promotions and commissions (Strategy pattern, TDD)

---

### 4. [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Fees, promotions and commissions (Strategy pattern, TDD)

> **Objective:** Calculate the right fee for each service and the agent's share. Your three commits here are graded as TDD evidence.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 3.25 h | Wed 22:30 to Thu 22:00 | **Strategy**: one class for each fee type (fixed, percentage, tiered, zero for promotions) |

**Requirements:** FR-16, FR-17, FR-24, BR-03 to BR-07, BR-12, BR-14

**Before you start:** your own [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| `FeesPort.quote`, with promotions | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 11:00 |
| `commissionFor` and `recordFinancials` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 11:00 |
| The fee admin endpoints | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 16:30 |
| The three fee commits on `main` | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) | Thu 09:30 |
| The Strategy note | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Thu 22:00 |

**Contracts**

- You build `FeesPort`: `quote({ categoryId, billerId, amount, at })`, `commissionFor(fee)`, `recordFinancials(tx, data)`.
- `quote` must also return the fee rule ID, its version and the promotion ID. `bill_inquiries` stores them, and the rule ID is required.

**Files and folders:** `src/modules/fees-commissions/domain/strategies/`, `src/modules/fees-commissions/`, `docs/patterns/strategy.md`

**Steps, as small pull requests**

**Part 1: fee rules**, Wed 22:30 to Thu 09:30, branch `feature/31-fee-rules`

- [ ] Commit 1: `test(fees): failing tests for fee rules`.
- [ ] Commit 2: `feat(fees): pass fee tests with conditionals`.
- [ ] Commit 3: `refactor(fees): replace conditionals with Strategy`.
- [ ] Save the AI prompt and answer while you work. The pattern note needs them.

**Part 2: promotions and commission**, Thu 09:30 to 11:00, branch `feature/31-promotion-commission`

- [ ] Add the zero-fee strategy and `POST /admin/promotions`. Allow one active promotion for each biller.
- [ ] Build `quote`, `commissionFor` (40%) and `recordFinancials`.
- [ ] Merge by Thursday late morning. Beshoy needs all three methods.

**Part 3: fee admin endpoints**, Thu 16:00 to 16:30, branch `feature/31-admin-fees`

- [ ] Do this **after** fraud checks and the catalog list. The first payment does not need it.
- [ ] Build the two admin endpoints. Save each change as a new version and audit it.

**Part 4: strategy note**, Thu 21:30 to 22:00, branch `feature/31-strategy-note`

- [ ] Write `docs/patterns/strategy.md` in five parts: problem, code before, AI prompt and answer, your critique, final code.

**Required tests and acceptance**

- [ ] Fixed 2.50 EGP for electricity and water
- [ ] Mobile 1.5%, around the 1 EGP minimum
- [ ] Internet at 200.00 and 200.01 EGP
- [ ] Promotion just before, at and after its start and end
- [ ] A 2.50 EGP fee gives 1.00 EGP commission, and a zero fee gives zero
- [ ] Every acceptance box in [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) is ticked

**If you are blocked:** Fee rules are pure calculations. You can write all of them with only `Money`.

**Done when:** `quote`, `commissionFor` and `recordFinancials` are on `main`, and the three TDD commits are visible in its history.

**Next:** [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Fraud checks and payment limits (Chain of Responsibility)

---

### 5. [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Fraud checks and payment limits (Chain of Responsibility)

> **Objective:** Stop unsafe payments with a clear reason, before any money is held.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 2.75 h | Thu 11:30 to 22:30 | **Chain of Responsibility**: blocked account, single-payment limit, daily limit, velocity |

**Requirements:** FR-18, FR-19, FR-24, BR-01, BR-02, BR-08, BR-14

**Before you start:** your own [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| `FraudPort.evaluate` with all four rules | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 14:30 |
| The limit admin endpoints | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 17:00 |
| The Chain of Responsibility note | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Thu 22:30 |

**Contracts**

- You build `FraudPort.evaluate(tx, { account, amount, paidToday, attemptsLast60s, now })`. It returns `{ approved, reasonCode, message }`.
- Beshoy passes in the payment totals. Fraud code never reads payment tables.

**Files and folders:** `src/modules/fraud-checks/domain/rules/`, `src/modules/fraud-checks/`, `docs/patterns/chain-of-responsibility.md`

**Steps, as small pull requests**

**Part 1: limit rules as a chain**, Thu 11:30 to 12:30, branch `feature/35-limits-chain`

- [ ] Write failing tests, then a simple version, then the chain. Keep the simple commit as the "code before".
- [ ] Read limits from `limit_rules`, not from constants.
- [ ] Stop at the first failure and return its reason.

**Part 2: velocity rule**, Thu 13:00 to 14:30, branch `feature/35-velocity`

- [ ] Add the velocity rule at the end. The 5th payment passes and the 6th blocks the account for 10 minutes.
- [ ] Block through `AccountsPort.blockTemporarily` and audit it. You need your own [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) part 3 first.
- [ ] Make sure the block is saved even though the payment is rejected. A rollback would erase it.

**Part 3: limit admin endpoints**, Thu 16:30 to 17:00, branch `feature/35-admin-limits`

- [ ] Do this after the catalog list. Build the two admin endpoints, with versions and audit.

**Part 4: chain note**, Thu 22:00 to 22:30, branch `feature/35-chain-note`

- [ ] Write `docs/patterns/chain-of-responsibility.md` with the same five parts.

**Required tests and acceptance**

- [ ] Below 5 EGP and above 10,000 EGP are rejected, and the exact limits pass
- [ ] Daily limit: 5,000 EGP Basic, 30,000 EGP Verified
- [ ] Payments 5 and 6 in 60 seconds, and the account works again after 10 minutes, with a fake clock
- [ ] A minimum above the maximum is refused
- [ ] Every acceptance box in [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) is ticked

**If you are blocked:** Every rule is a pure function. Test them with made-up accounts and totals.

**Done when:** `evaluate` is on `main`, every rule has limit tests, and an admin can change limits without a restart.

**Next:** [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Biller catalog

---

### 6. [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Biller catalog

> **Objective:** Show customers which billers they can pay, and let an admin manage them.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 2 points | 1.25 h | Thu 14:30 to 16:00 | None |

**Requirements:** FR-6, FR-7, NFR-4

**Before you start:** your own [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| `CatalogPort` and the biller list | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 15:00 |

**Contracts**

- You build `CatalogPort`: `getActiveService(serviceId)` and `getBiller(billerId)`.
- `billers.adapter_code` must match the codes in Beshoy's factory.

**Files and folders:** `src/modules/biller-catalog/`

**Steps, as small pull requests**

**Part 1: biller list**, Thu 14:30 to 15:00, branch `feature/29-biller-list`

- [ ] Build `GET /billers`, `GET /billers/:id` and `CatalogPort`. Hide disabled billers and services.
- [ ] **Merge this before any admin endpoint.** The first full payment needs it.

**Part 2: catalog admin endpoints**, Thu 15:30 to 16:00, branch `feature/29-admin-catalog`

- [ ] Build the four admin endpoints. Disable billers, never delete them.
- [ ] Hard case 8 uses these endpoints to add a new biller.

**Required tests and acceptance**

- [ ] A disabled biller is hidden and accepts no new payment
- [ ] Add, edit, disable, and the wrong role
- [ ] Every acceptance box in [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) is ticked

**If you are blocked:** The list needs only your seed data. If the role guard is late, build the list first.

**Done when:** Beshoy's inquiry uses the real `CatalogPort`, and every admin change is audited.

**Next:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hard cases 4 and 8, money tests, client and load test

---

### 7. [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hard cases 4 and 8, money tests, client and load test

> **Objective:** Prove that money is always correct, that a new biller is easy to add, and how fast the system really is.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 2 points | 4.5 h | Thu 15:00 to Fri 12:00 | None |

**Requirements:** NFR-1, NFR-2, NFR-4, NFR-5, NFR-6, Brief 3.4 simple client

**Before you start:** your own [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) and [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) and [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) and [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| Payments connected to the real wallet | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 14:30 |
| The first full payment and the tag `monolith-baseline` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Merge gate | Thu 17:30 |
| Payments connected to real fees | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 15:30 |
| The full life cycle check | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) Beshoy | Merge gate | Fri 09:00 |
| The final coverage number | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Result | Fri 13:00 |
| `docs/testing/tdd-evidence.md` | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Document | Fri 13:00 |
| The endpoint test results | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Result | Thu 23:00 |
| The broker and worker test results | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Ahmed Ali | Result | Fri 14:30 |
| The outage test result | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Result | Thu 20:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| Coverage gaps closed in Hamza's modules | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali) | Thu 21:30 |
| Hard case 4 green | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 19:30 |
| Hard case 8 green | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 19:30 |
| The load test result | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Fri 10:30 |

**Contracts**

- Hard case 4 uses the real `WalletPort` through `POST /payments`.
- Hard case 8 adds a fake fourth biller through `BillerGateway` and configuration only.

**Files and folders:** `test/hard-cases/hc-04-concurrent-payments.spec.js`, `test/hard-cases/hc-08-new-biller.spec.js`, `test/integration/`, `src/modules/accounts-wallet/`, `src/modules/fees-commissions/`, `src/modules/fraud-checks/`, `src/modules/biller-catalog/`, `src/modules/audit/`, `scripts/paylink-cli.js`, `test/load/`, `docs/testing/load-test.md`, `docs/report/testing.md`

**Steps, as small pull requests**

**Part 1: hard cases 4 and 8**, Thu 15:00 to 19:30, branch `feature/100-hc-04-hc-08`

- [ ] `hc-04-concurrent-payments.spec.js`: send two payments together, with money for one. Repeat many times.
- [ ] On the integrated API, submit a valid payment and a valid top-up concurrently for the same funded customer. Use the real Accounts, Wallet and Audit adapters on PostgreSQL. Confirm both responses succeed and reconcile the final balances, ledger and audit entries. Keep the H3 lock regression to cover the exact interleaving.
- [ ] `hc-08-new-biller.spec.js`: add a fake biller, pay through it, and list the files you needed.
- [ ] Tell Beshoy when both pass. ElectroCo v2 waits for them.

**Part 2: money tests and client**, Thu 19:30 to 21:30, branch `feature/100-money-tests-client`

- [ ] Compare every ledger row with its audit row. None may be missing.
- [ ] Read the coverage report and fill the gaps in your five modules.
- [ ] Build `scripts/paylink-cli.js`: login, balance, top-up, inquiry, pay, status. Use only the public API.

**Part 3: load test**, Fri 09:30 to 10:30, branch `feature/100-load-test`

- [ ] Seed at least 1,200 funded customers on Thursday night. The velocity rule blocks one account after 5 payments in a minute.
- [ ] Run 100 payments per second for 60 seconds. Record the rate, errors, slowest answers and the computer used.
- [ ] Report the real number, even if it misses the target. Send it to Beshoy at once.

**Part 4: test report**, Fri 11:30 to 12:00, branch `feature/100-test-report`

- [ ] Write `docs/report/testing.md`: test counts, coverage, 8 hard cases, all 6 NFR results, and the TDD links.
- [ ] Start with the tables. Add the final coverage number when Ahmed Ali confirms it.

**Required tests and acceptance**

- [ ] Hard case 4: one succeeds, one is Rejected, balance never negative
- [ ] Hard case 8: only an adapter and configuration are added
- [ ] 100% of ledger rows have an audit row
- [ ] No double charge after the load test
- [ ] Every acceptance box in [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) is ticked

**If you are blocked:** Write the load-test data script, the client and your unit tests. None of them needs the payment flow.

**Done when:** Both hard cases are green in CI, and the load result and testing section are in the repository.

**Next:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README, final report, demo and submission

---

### 8. [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README, final report, demo and submission

> **Objective:** Turn the finished work into what the TA grades: README, report, demo, and a submission on time.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 0 points: tests and documents, but real work | 4.25 h | Thu 22:30 to Fri 17:30 | You collect the pattern catalogue from Beshoy |

**Requirements:** Brief 4 final deliverables, Brief 5 AI use, Brief 7 rules

**Before you start:** from teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| All 7 containers running together | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Merge gate | Thu 23:00 |
| Beshoy's prompt log | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Beshoy | Document | Fri 14:30 |
| Ahmed Ali's prompt log | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Document | Fri 16:00 |
| The pipeline and deployment section | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Document | Fri 16:00 |
| The one-page quality analysis | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Beshoy | Document | Fri 12:00 |
| The pattern table and checked notes | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Beshoy | Document | Fri 14:30 |
| `docs/electroco-v2-change.md` | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) Beshoy | Document | Fri 10:00 |
| ADR-001 | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Document | Fri 12:30 |
| ADR-002 | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Ahmed Ali | Document | Fri 15:00 |
| The clean-clone result | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Result | Fri 10:30 |
| The refund path working | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Merged test | Thu 20:00 |
| The final review result | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Beshoy | Release gate | Fri 15:00 |
| The green `final` tag | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Release gate | Fri 17:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The README with two commands | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (Ahmed Ali) | Thu 23:00 |
| The finished grading checklist | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (Ahmed Ali) | Fri 16:30 |

**Contracts**

- Report: one PDF, 15 pages or fewer, with everything in the Reference section of [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132).
- Prompt log columns: Date, Author, Stage, Tool and model, Prompt, Summary of answer, Verdict and why.

**Files and folders:** `README.md`, `docs/prompt-log/hamza.md`, `docs/prompt-log.md`, `docs/report/`, `docs/PayLink_Final_Report.pdf`, `docs/demo.md`, `docs/grading-checklist.md`

**Steps, as small pull requests**

**Part 1: README**, Thu 22:30 to 23:00, branch `feature/132-readme`

- [ ] Write the two commands: clone, then `docker compose -f PayLink/compose.yaml up --build`.
- [ ] Remove the text that calls features future work. Link the report, ADRs, patterns and roadmaps.
- [ ] Try every command. Ahmed Ali uses this file for the clean-clone check.

**Part 2: demo**, Fri 10:30 to 11:30, branch `feature/132-demo`

- [ ] Write a script with times for 8 minutes. Give every teammate a speaking part.
- [ ] Scenes: a paid bill with balances before and after, a failed payment refunded with its SMS, and the pipeline deploying.
- [ ] Record the pipeline scene early. Save the link in `docs/demo.md` and test it while signed out.

**Part 3: report**, Fri 12:00 to 15:00, branch `feature/132-report`

- [ ] Create the outline on Thursday night, so teammates can send their sections directly.
- [ ] Merge the three prompt logs and count accepted, fixed and rejected answers.
- [ ] Add the Phase 2 roles and the AI lessons with those numbers. Export the PDF.

**Part 4: grading checklist**, Fri 15:00 to 15:30, branch `feature/132-grading-checklist`

- [ ] Link evidence for every item in section 9 of the plan (it is in [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)), then tell Ahmed Ali to create the tag.

**Part 5: submission**, Fri 17:00 to 17:30, no pull request

- [ ] After the tag is green, upload the PDF and save proof.
- [ ] From Saturday, practise live changes together: a fee rule, a biller, a notification channel.

**Required tests and acceptance**

- [ ] Every README command works from a clean clone
- [ ] Every link in the PDF and checklist opens
- [ ] The video plays while signed out
- [ ] Every acceptance box in [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) is ticked

**If you are blocked:** Write the report outline, the demo script and the AI lessons. Leave a marked gap for each missing number.

**Done when:** The PDF is on the course page, the `final` tag is green, and all three of you have confirmed it.

**Next:** you have finished your main issues. Help with the final tag and the submission.

## D. Dependencies

**You rarely need a whole issue.** An **interface**, **migration** or **partial PR** is enough to continue, even while its issue stays open. Only a **merge gate** or **release gate** means that you must really wait.

| My task | Waiting for | Teammate | Required deliverable | What I can do meanwhile | Who I unblock |
| --- | --- | --- | --- | --- | --- |
| [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) | Ahmed Ali | **Partial PR:** The packages pull request<br/>**Partial PR:** Database access for tests, locally and in CI | Work on files that need no new package: SQL, contracts, decisions<br/>Write the SQL and the test cases | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) (Beshoy), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) (Beshoy), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (Ahmed Ali), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) (Ahmed Ali), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (Ahmed Ali) |
| [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Partial PR:** The module folders and `/docs`<br/>**Interface:** The contracts and fakes | Write plain functions and unit tests<br/>Write pure rules and their unit tests | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) (Beshoy), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (Ahmed Ali), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (Ahmed Ali) |
| [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) | Only your own [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) | - | - | Start when your own earlier work is merged | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) |
| [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** The contracts and fakes | Write pure rules and their unit tests | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) |
| [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** The contracts and fakes | Write pure rules and their unit tests | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) |
| [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** The contracts and fakes | Write pure rules and their unit tests | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) |
| [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Partial PR:** Payments connected to the real wallet<br/>**Merge gate:** The first full payment and the tag `monolith-baseline`<br/>**Partial PR:** Payments connected to real fees<br/>**Result:** The endpoint test results<br/>**Result:** The outage test result | Test your part with the fake wallet<br/>Write the code and tests on your branch<br/>Test ledger and audit with wallet calls only<br/>Write the rest of the section | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (Ahmed Ali), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) |
| [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (more) | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | Beshoy | **Merge gate:** The full life cycle check | Seed the 1,200 customers and do a small trial run | Same as above |
| [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (more) | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | Ahmed Ali | **Result:** The final coverage number<br/>**Document:** `docs/testing/tdd-evidence.md` | Write the tables and leave a marked gap<br/>Write the rest of the section | Same as above |
| [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (more) | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) | Ahmed Ali | **Result:** The broker and worker test results | Write the rest of the section | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | Ahmed Ali | **Merge gate:** All 7 containers running together | Test against the API, database and mocks you already have | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (Ahmed Ali) |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | Beshoy | **Document:** Beshoy's prompt log<br/>**Document:** The one-page quality analysis<br/>**Document:** The pattern table and checked notes<br/>**Release gate:** The final review result | Write your own entries<br/>Write the other report sections<br/>Collect the evidence links | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | Ahmed Ali | **Document:** Ahmed Ali's prompt log<br/>**Document:** The pipeline and deployment section<br/>**Result:** The clean-clone result<br/>**Release gate:** The green `final` tag | Write your own entries<br/>Write the other report sections<br/>Check module imports, secrets and unfinished code<br/>Check that the PDF opens and the video link works | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | Beshoy | **Document:** `docs/electroco-v2-change.md` | Write the other report sections | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Document:** ADR-001 | Write the other report sections | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) | Ahmed Ali | **Document:** ADR-002 | Write the other report sections | Same as above |
| [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (more) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Merged test:** The refund path working | Record the other scenes | Same as above |

## E. Daily schedule

The times come from the real dependencies. Review time is included: about 15 minutes in most half-days. **Tell the group when you are more than 1 hour late.**

| When | Work on, in this order | Merged by the end | Checkpoint |
| --- | --- | --- | --- |
| **Wed 16**, morning<br/>09:00 to 13:00 | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) decisions<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) money<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) tables<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) seed data<br/>Lead the decisions call at 09:00 | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) decisions<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) money<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) tables | None |
| **Wed 16**, afternoon<br/>14:00 to 18:00 | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) seed data<br/>[#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) login and roles<br/>[#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) accounts and audit<br/>[#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) ledger and holds | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) seed data<br/>[#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) login and roles<br/>[#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) accounts and audit | **C1** Foundation merged (14:30) |
| **Wed 16**, evening<br/>19:00 to 23:00 | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) ledger and holds<br/>[#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) capture and release<br/>[#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) top-up and commission<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) fee rules<br/>30 min buffer | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) ledger and holds<br/>[#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) capture and release<br/>[#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) top-up and commission | **C2** Modules work alone (23:00) |
| **Thu 17**, morning<br/>09:00 to 13:00 | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) fee rules<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) promotions and commission<br/>[#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) verify and block accounts<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) limit rules as a chain<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) velocity rule | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) verify and block accounts<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) fee rules<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) promotions and commission<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) limit rules as a chain | None |
| **Thu 17**, afternoon<br/>14:00 to 18:00 | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) velocity rule<br/>[#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) biller list<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) hard cases 4 and 8<br/>[#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) catalog admin endpoints<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) fee admin endpoints<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) limit admin endpoints | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) fee admin endpoints<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) velocity rule<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) limit admin endpoints<br/>[#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) biller list<br/>[#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) catalog admin endpoints | **C3** First real payment (17:30) |
| **Thu 17**, evening<br/>19:00 to 23:00 | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) hard cases 4 and 8<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) money tests and client<br/>[#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) ADR-003<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) strategy note<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) chain note<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README<br/>Create the report outline. Seed the load-test customers. 20 min buffer | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) ADR-003<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) strategy note<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) chain note<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) hard cases 4 and 8<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) money tests and client<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README | **C4** All 8 hard cases green (20:00)<br/>**C5** Full system runs (23:00) |
| **Fri 18**, morning<br/>08:00 to 13:00 | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) load test<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) demo<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) test report<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) report<br/>Send teammates the missing report sections | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) load test<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) demo | **C6** ElectroCo v2 merged (10:00)<br/>**C7** Demo recorded (11:30) |
| **Fri 18**, afternoon<br/>14:00 to 18:00 | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) report<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) grading checklist<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) submission<br/>30 min buffer after submission | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) test report<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) report<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) grading checklist<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) submission | **C8** Final tag (17:00)<br/>**C9** Submitted (17:30) |

**If you fall behind, in this order**

1. **Protect the wallet.** If hold, capture and release are not merged by Wednesday 23:00, finish them first on Thursday. Move the fee work back.
2. Move the admin endpoints (fees, limits, catalog) to the end. The first payment does not need them.
3. Ask Beshoy to pair with you on the wallet, not on fees or fraud.
4. Skip [#139](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/139) completely. Never cut hard cases 4 and 8, the internet fee or the audit log.

**From Saturday 19 December:** Practise adding a fee rule with a test in 20 minutes. Then swap: try a new biller and a new notification channel.

## F. Handoffs

Send a message when the pull request is **merged**, not when it is opened. Start it with the issue number.

| When this is merged | Planned | Tell, and what they can continue |
| --- | --- | --- |
| The written decisions ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)) | Wed 10:00 | **Beshoy:** [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) |
| The `Money` class ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)) | Wed 10:30 | **Beshoy:** [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41)<br/>**Ahmed Ali:** [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) |
| The migrations for your tables ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)) | Wed 13:00 | **Beshoy:** [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41)<br/>**Ahmed Ali:** [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| Login tokens and the role guard ([#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)) | Wed 15:30 | **Beshoy:** [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38)<br/>**Ahmed Ali:** [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) |
| `AccountsPort.getContact` ([#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)) | Wed 17:00 | **Ahmed Ali:** [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) |
| Real `hold`, `capture` and `release` ([#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24)) | Wed 21:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| `WalletPort.creditCommission` ([#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24)) | Wed 22:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| Wallet top-up ([#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24)) | Wed 22:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| The three fee commits on `main` ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)) | Thu 09:30 | **Ahmed Ali:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| `FeesPort.quote`, with promotions ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)) | Thu 11:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| `commissionFor` and `recordFinancials` ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)) | Thu 11:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| `FraudPort.evaluate` with all four rules ([#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35)) | Thu 14:30 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| `CatalogPort` and the biller list ([#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29)) | Thu 15:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| The fee admin endpoints ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)) | Thu 16:30 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| The limit admin endpoints ([#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35)) | Thu 17:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| Hard case 4 green ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)) | Thu 19:30 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| Hard case 8 green ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)) | Thu 19:30 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| Coverage gaps closed in Hamza's modules ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)) | Thu 21:30 | **Ahmed Ali:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) |
| The Strategy note ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)) | Thu 22:00 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| The Chain of Responsibility note ([#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35)) | Thu 22:30 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| The README with two commands ([#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)) | Thu 23:00 | **Ahmed Ali:** [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |
| The load test result ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)) | Fri 10:30 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| The finished grading checklist ([#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)) | Fri 16:30 | **Ahmed Ali:** [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |

**Example messages for the most important handoffs**

> **To Beshoy:** Decisions are merged ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)). You can finish the contracts. The TA says the deadline hour is ___.

> **To Beshoy and Ahmed Ali:** `Money` is on `main` ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)). Use strings like "350.00", never JavaScript numbers.

> **To Beshoy and Ahmed Ali:** All 23 tables are on `main` ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)). Run `docker compose down -v` once to reset your local database. Please check your own tables.

> **To Beshoy and Ahmed Ali:** The role guard is on `main` ([#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)). Beshoy: payment lookup. Ahmed Ali: report endpoints.

> **To Ahmed Ali:** `getContact` is ready ([#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)). You can replace the fake.

> **To Beshoy:** Hold, capture and release are on `main` and tested ([#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24)). You can connect the real wallet.

> **To Beshoy:** Fees are ready: `quote`, `commissionFor` and `recordFinancials` ([#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)). Replace the fake.

> **To Beshoy:** All four fraud rules are on `main` ([#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35)). A block must be saved even when the payment is rejected.

> **To Beshoy:** `CatalogPort` is on `main` ([#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29)). This is the last piece from me for the first payment.

> **To Beshoy:** Hard cases 4 and 8 are green ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)). You can freeze for v2 when the others are green too.

> **To Ahmed Ali:** The README is ready ([#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)). Please follow it exactly on a clean clone and tell me what breaks.

> **To Beshoy:** Load test result: ___ payments per second, ___ errors, slowest ___ ms ([#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)). Use these in the analysis.

> **To Ahmed Ali:** Every checklist item has evidence ([#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132)). Please create the `final` tag now. Nobody merges after this.

**If you are blocked for more than 30 minutes,** write: what you need, from which issue, and what you are doing meanwhile.

## G. Final checklist

**Implementation**

- [ ] [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Foundation: decisions, Money and database
- [ ] [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Accounts, login, roles and audit log
- [ ] [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Wallet, ledger, holds and releases
- [ ] [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Fees, promotions and commissions (Strategy pattern, TDD)
- [ ] [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Fraud checks and payment limits (Chain of Responsibility)
- [ ] [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Biller catalog
- [ ] [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hard cases 4 and 8, money tests, client and load test
- [ ] [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README, final report, demo and submission

**Tests**

- [ ] Unit tests for your modules, with their `domain` and `application` code above 70%
- [ ] Integration tests against the API and a real PostgreSQL database
- [ ] Hard cases 4 and 8 green in CI

**Patterns, ADR and AI log**

- [ ] Notes for Strategy and Chain of Responsibility: problem, code before, AI prompt and answer, critique, final code
- [ ] ADR-003, data ownership, with at least 2 options compared
- [ ] TDD feature: Fee calculation, with three commits in the right order on `main`
- [ ] Prompt log: at least 4 entries, 2 of them fixed or rejected, in `docs/prompt-log/hamza.md`, then merge all three logs

**Evidence for your grade**

- [ ] Links to the three fee commits
- [ ] Hard cases 4 and 8 green in CI
- [ ] Load test result with the real numbers
- [ ] The audit test that finds no ledger row without a record
- [ ] Your commits come from your own GitHub account

**Pull requests and reviews**

- [ ] All your pull requests are merged or explained
- [ ] You reviewed the pull requests from Ahmed Ali
- [ ] The contracts in [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) have approval from all of you

**Report and demo**

- [ ] Testing section with all 6 NFR results
- [ ] AI lessons with numbers from the prompt log
- [ ] Who led what in each phase
- [ ] Final PDF, 15 pages or fewer
- [ ] Demo: Direct the recording, and explain the wallet, fees and fraud checks

**Individual discussion (10 points, from 19 December)**

- [ ] You can start the project and find each module
- [ ] You can explain every file you committed, and all three ADRs
- [ ] Practise adding a fee rule with a test in 20 minutes. Then swap: try a new biller and a new notification channel.

[Back to the shared roadmap](README.md)
