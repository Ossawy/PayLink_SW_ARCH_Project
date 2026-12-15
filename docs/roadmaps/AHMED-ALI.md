# Ahmed Ali: Phase 2 roadmap

**Role:** Quality and DevOps lead. **GitHub:** @Ahmed-200754. **Deadline:** Friday 18 December 2026.

[Shared roadmap](README.md) · [Hamza](HAMZA.md) · [Beshoy](BESHOY.md) · [Project board](https://github.com/users/Beshoy21/projects/2/views/1)

**On this page:** [A. Start here](#a-start-here) · [B. My roadmap](#b-my-roadmap) · [C. Issue guide](#c-issue-guide) · [D. Dependencies](#d-dependencies) · [E. Daily schedule](#e-daily-schedule) · [F. Handoffs](#f-handoffs) · [G. Final checklist](#g-final-checklist)

## A. Start here

> [!IMPORTANT]
> **Open [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) first.** Install the shared packages and merge them alone.

| | |
| --- | --- |
| **First branch** | `feature/7-packages` |
| **Read before coding** | `package.json`, `jest.config.js`, `eslint.config.js` and `.dockerignore`<br/>`compose.yaml` and `.github/workflows/ci.yml`<br/>The biller table in section 2.4 of the brief, for your mock servers |
| **Do I wait for anyone?** | No. Nothing blocks you. Join the 30-minute decisions call at 09:00, and let `npm install` run during it. |
| **Who needs my work first?** | **Hamza** needs the packages for Money and the database. **Beshoy** needs them for the app skeleton. |

**Your first hour, Wednesday 09:00 to 10:00**

- [ ] **09:00 to 09:30:** join the decisions call and start the installation.
- [ ] **09:30 to 10:00:** run lint, build and test, then open the packages pull request.
- [ ] Ask for a review immediately, and merge it by about 10:30.

**How to work**

1. Update first, then branch:

   ```sh
   git switch main
   git pull
   git switch -c feature/7-packages
   ```

2. **Before you ask for a review,** merge the latest `main` into your branch. Then run `npm run lint`, `npm run build` and `npm test`. A push after the approval cancels the approval.
3. Write `Part of #7` in the description. Use `Closes #7` only in the last pull request of an issue.
4. Merge with **Create a merge commit**. Never squash or rebase, because that erases the TDD commits we are graded on.
5. Commit with the email that is linked to your own GitHub account. Name the AI tool in the commit message when it wrote more than half of the change.
6. If `main` turns red, everyone helps fix it first.
7. Move your own card on the project board when you start, ask for a review, and finish.

**Reviews:** you review **Beshoy**. **Hamza** reviews you. Answer within 30 minutes during work hours. After 2 hours without an answer, ask the third person.

## B. My roadmap

Work from top to bottom. Solid arrows show your order. Dotted arrows show what you need from teammates.

```mermaid
flowchart TD
  A1a["#7 Packages"]
  A1["#7 Tests, settings, PostgreSQL"]
  A2["#52 AquaCo mock and adapter"]
  A3["#54 TopUpNet and callbacks"]
  A4["#58 Events and notifications"]
  A5["#61 Reconciliation"]
  A6["#72 Outbox, RabbitMQ, worker"]
  A2i["#52 AquaCo payments"]
  A4i["#58 Real messages, hard case 5"]
  A7a["#79 CI tests and coverage"]
  A5i["#61 Real reconciliation, hard case 7"]
  A3i["#54 TopUpNet payments, hard case 6"]
  A7["#79 Full Docker system"]
  A8a["#108 Deployment, rollback, documents"]
  A8b["#108 Clean-clone check"]
  AN["#72, #52, #58 ADR-002 and pattern notes"]
  A7c["#79 Final coverage, TDD links"]
  A8c["#108 Final tag"]
  B1(["#12 Skeleton and factory<br/>Beshoy"])
  H1(["#8 Money and tables<br/>Hamza"])
  H2(["#21 Accounts, login, audit<br/>Hamza"])
  B6(["#66 First real payment<br/>Beshoy"])
  B5(["#46 Outcomes and refunds<br/>Beshoy"])
  B5b(["#46 Re-query<br/>Beshoy"])
  H8a(["#132 README<br/>Hamza"])
  B7(["#101 Life cycle check and v2<br/>Beshoy"])
  H7(["#100 Hard cases 4 and 8, money tests, client<br/>Hamza"])
  B6c(["#66 API and unit tests<br/>Beshoy"])
  H8b(["#132 Report, demo, checklist<br/>Hamza"])
  A1a --> A1
  A1 --> A2
  A2 --> A3
  A3 --> A4
  A4 --> A5
  A5 --> A6
  A6 --> A2i
  A2i --> A4i
  A4i --> A7a
  A7a --> A5i
  A5i --> A3i
  A3i --> A7
  A7 --> A8a
  A8a --> A8b
  A8b --> AN
  AN --> A7c
  A7c --> A8c
  B1 -.-> A2
  H1 -.-> A2
  B1 -.-> A3
  H1 -.-> A3
  B1 -.-> A4
  H1 -.-> A4
  H2 -.-> A5
  B6 -.-> A2i
  B6 -.-> A4i
  B6 -.-> A7a
  B5 -.-> A5i
  B6 -.-> A3i
  B5b -.-> A3i
  H8a -.-> A8b
  B7 -.-> A8b
  H7 -.-> A7c
  B6c -.-> A7c
  H8b -.-> A8c
  classDef ready fill:#bbf7d0,stroke:#15803d,color:#052e16
  classDef wait fill:#fef3c7,stroke:#b45309,color:#451a03
  classDef own fill:#f1f5f9,stroke:#475569,color:#0f172a
  classDef par fill:#dbeafe,stroke:#2563eb,color:#172554,stroke-dasharray:6 4
  classDef fin fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef ext fill:#ffffff,stroke:#6b7280,color:#111827,stroke-dasharray:3 3
  classDef crit stroke-width:4px,stroke:#dc2626
  class A1a,A1 ready
  class A6,A2i,A4i,A5i,A3i wait
  class A7 own
  class A2,A3,A4,A5,A7a par
  class A8a,A8b,AN,A7c,A8c fin
  class A1a,A1,A6,A7,A8b,A8c crit
  class B1,H1,H2,B6,B5,B5b,H8a,B7,H7,B6c,H8b ext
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

**Compared with the project board.** The [board](https://github.com/users/Beshoy21/projects/2/views/1) lists your issues in the same order as this roadmap: #7, #52, #54, #58, #61, #72, #79, #108. [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) is in **Ready**, and the rest are in **Backlog**. I recommend these small changes inside the issues:

| Change | Technical reason |
| --- | --- |
| Build notifications ([#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58)) before the TopUpNet callback ([#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), part 2) | This keeps your TDD feature early. The callback endpoint is not urgent until Thursday. |
| Build the broker ([#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)) on a branch before the first payment | Only the merge must wait for the tag `monolith-baseline`. |
| Finish the integration parts of [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) and [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) on Thursday, after Beshoy's parts arrive | They need parts of [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) and [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66). Leave those issues open until then. |

## C. Issue guide

Tick the boxes in the GitHub issue, so everyone sees the progress. The times are estimates, about **28 hours** of work in total. They assume that you use AI tools and know the topic.

### 1. [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Foundation: packages, test setup, settings and PostgreSQL

> **Objective:** Give everyone one working setup for packages, tests, settings and the database. Your packages pull request unblocks both teammates.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 1.5 points | 2.5 h | Wed 09:30 to 12:30 | None |

**Requirements:** BR-14, NFR-6

**Before you start:** nothing. Start now.

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The packages pull request | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) (Hamza), [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) (Beshoy) | Wed 10:30 |
| Database access for tests, locally and in CI | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) (Hamza) | Wed 12:00 |
| Jest and ESLint covering `mocks/` and `test/` | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy) | Wed 11:00 |
| The settings for addresses, timeouts and keys | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy) | Wed 12:30 |

**Contracts**

- You are the only editor of `package.json`, `package-lock.json`, `compose.yaml`, `Dockerfile` and `.github/`.
- Keep the CI job names **Node checks** and **Compose smoke test**. Branch protection uses them.

**Files and folders:** `package.json`, `package-lock.json`, `jest.config.js`, `eslint.config.js`, `.dockerignore`, `test/`, `compose.yaml`, `.env.example`, `src/shared/config/`, `compose.dev.yaml`, `.github/workflows/ci.yml`

**Steps, as small pull requests**

**Part 1: packages**, Wed 09:30 to 10:30, branch `feature/7-packages`

- [ ] Join Hamza's 30-minute decisions call first.
- [ ] Install `pg`, `node-pg-migrate`, `decimal.js`, `@nestjs/swagger`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/schedule`, `amqplib` and `fast-xml-parser`.
- [ ] Run lint, build and test. **Merge this alone, by about 10:30.**

**Part 2: test setup**, Wed 10:30 to 11:00, branch `feature/7-test-setup`

- [ ] Make Jest and ESLint include `test/`, `mocks/` and `scripts/`. Today they look only in `src/`.
- [ ] Allow `migrations/` and `mocks/` in `.dockerignore`.

**Part 3: PostgreSQL tests**, Wed 11:00 to 12:00, branch `feature/7-postgres-tests`

- [ ] Add `compose.dev.yaml` with a published database port, and PostgreSQL 17 in CI.

**Part 4: settings**, Wed 12:00 to 12:30, branch `feature/7-settings`

- [ ] Define every setting now, including the ElectroCo version override and signing key. Then `compose.yaml` stays unchanged during the v2 change.
- [ ] Stop the app with a clear message when a required setting is missing.

**Required tests and acceptance**

- [ ] A sample test in `test/` runs in CI
- [ ] A lint error in `mocks/` fails the lint command
- [ ] One test runs `SELECT 1` locally and in CI
- [ ] A missing setting stops the app
- [ ] Every acceptance box in [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) is ticked

**If you are blocked:** Nobody can block you here. If installation is slow, write `compose.dev.yaml` and the settings list.

**Done when:** All three of you can run lint, build, unit tests and a database test from `main`.

**Next:** [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock, adapter and integration (Adapter pattern)

---

### 2. [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock, adapter and integration (Adapter pattern)

> **Objective:** Support a slower XML biller without changing any payment code.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 3 points | 2.75 h | Wed 12:30 to Fri 11:00 | **Adapter**: the main example in the report |

**Requirements:** FR-15, BR-03, BR-09, NFR-4

**Before you start:** your own [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| `BillerGateway` and the adapter factory | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 12:30 |
| The `Money` class | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Partial PR | Wed 10:30 |
| Payments connected to the real wallet | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 14:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| AquaCo payments working end to end | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 15:00 |
| The Adapter note | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Fri 11:00 |

**Contracts**

- You implement `BillerGateway`: `inquire`, `submitPayment`, `queryStatus`.
- No XML or AquaCo name may leave `biller-integration/aquaco/`.

**Files and folders:** `mocks/aquaco/`, `src/modules/biller-integration/aquaco/`, `test/integration/`, `docs/patterns/adapter.md`

**Steps, as small pull requests**

**Part 1: AquaCo mock**, Wed 12:30 to 14:30, branch `feature/52-aquaco-mock`

- [ ] Build `mocks/aquaco/`: XML, a 2 to 4 second delay with a fast test setting, its own error codes, and switches to fail.
- [ ] Refuse any amount above the bill.

**Part 2: AquaCo adapter**, Wed 14:30 to 15:30, branch `feature/52-aquaco-adapter`

- [ ] Write failing contract tests, then a simple version, then the final adapter. Keep the simple commit for your note.
- [ ] Translate error codes into clear messages. Broken XML must not crash the app.

**Part 3: AquaCo integration**, Thu 15:00, branch `feature/52-aquaco-integration`

- [ ] Start when Beshoy merges the wallet part of [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66). You do not need all of [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66).
- [ ] Enable the real adapter in configuration, then pay a water bill and check a refusal.

**Part 4: adapter note**, Fri 10:30 to 11:00, branch `feature/52-adapter-note`

- [ ] Write `docs/patterns/adapter.md` in five parts: problem, code before, AI prompt and answer, your critique, final code.

**Required tests and acceptance**

- [ ] Success, refusal, amount above the bill, timeout and broken XML
- [ ] A water bill paid end to end
- [ ] No AquaCo code in Payment Processing
- [ ] Every acceptance box in [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) is ticked

**If you are blocked:** Build the mock first. It needs only your own test setup.

**Done when:** Water payments succeed and fail correctly through the API, and Beshoy can write hard case 3.

**Next:** [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet mock, adapter and callbacks

---

### 3. [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet mock, adapter and callbacks

> **Objective:** Support a biller that says "accepted" first and sends the real result later.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 3.75 h | Wed 15:30 to Thu 20:00 | **Adapter**: the asynchronous example |

**Requirements:** FR-14, FR-15, BR-04, BR-09, NFR-1

**Before you start:** your own [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| `BillerGateway` and the adapter factory | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 12:30 |
| The `Money` class | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Partial PR | Wed 10:30 |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |
| Payments connected to the real wallet | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 14:30 |
| Re-query of Unknown payments | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Beshoy | Partial PR | Thu 16:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| TopUpNet payments working end to end | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 19:30 |
| Hard case 6 green | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 20:00 |

**Contracts**

- You implement `BillerGateway`, plus `POST /callbacks/topupnet`.
- Valid callbacks call Beshoy's `applyOutcome`. "Accepted" never completes a payment.
- Callbacks carry a signed header with a shared secret.

**Files and folders:** `mocks/topupnet/`, `src/modules/biller-integration/topupnet/`, `src/modules/biller-integration/callbacks/`, `test/integration/`, `test/hard-cases/hc-06-duplicate-callback.spec.js`

**Steps, as small pull requests**

**Part 1: TopUpNet adapter**, Wed 15:30 to 17:30, branch `feature/54-topupnet-adapter`

- [ ] Build the mock: "accepted" first, then a signed callback. Add switches for failed, silent and repeated callbacks.
- [ ] Build the adapter. The customer chooses the amount, because there is no bill.

**Part 2: callbacks**, Wed 21:30 to 22:30, branch `feature/54-callbacks`

- [ ] Check the signature and save every receipt, including bad and repeated ones.
- [ ] Pass only the first valid result to `applyOutcome`. Use its fake until [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) is merged.
- [ ] After the configured silence, the payment becomes Unknown.

**Part 3: TopUpNet integration**, Thu 18:00 to 19:30, branch `feature/54-topupnet-integration`

- [ ] Start when Beshoy merges re-query in [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) and the wallet part of [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66).
- [ ] Test success, failure and a missing callback end to end.

**Part 4: hard case 6**, Thu 19:30 to 20:00, branch `feature/54-hc-06`

- [ ] Write `hc-06-duplicate-callback.spec.js`. Send both callbacks one after the other, and also at the same moment.

**Required tests and acceptance**

- [ ] Accepted, refusal, timeout and status
- [ ] Valid, repeated, unsigned and unmatched callbacks
- [ ] Hard case 6: completed once, the second is ignored and logged
- [ ] Every acceptance box in [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) is ticked

**If you are blocked:** Finish the callback endpoint with the fake `applyOutcome`. Only the last pull request needs Beshoy.

**Done when:** A top-up completes after its callback, a missing callback becomes Unknown, and hard case 6 is green.

**Next:** [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Event bus and notifications with retries (Observer pattern, TDD)

---

### 4. [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Event bus and notifications with retries (Observer pattern, TDD)

> **Objective:** Tell customers the result of each payment, without ever affecting the payment. Your retry commits are graded as TDD evidence.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 5 points | 3.75 h | Wed 17:30 to Fri 11:00 | **Observer**: Notifications subscribes to payment events |

**Requirements:** FR-22, FR-23, BR-11

**Before you start:** from teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |
| The module folders and `/docs` | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Partial PR | Wed 12:30 |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |
| Outcomes, events and automatic refunds | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Beshoy | Partial PR | Thu 12:00 |
| `AccountsPort.getContact` | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Hamza | Interface | Wed 17:00 |
| The first full payment and the tag `monolith-baseline` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Merge gate | Thu 17:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| SMS and push for real payments | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 15:30 |
| Hard case 5 green | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 18:00 |
| The Observer note | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Fri 11:00 |

**Contracts**

- You build `EventPublisher.publish(tx, event)` with the envelope `{ eventId, type, version, occurredAt, payload }`.
- You read contact details with Hamza's `AccountsPort.getContact`.
- Unknown sends no final message.

**Files and folders:** `src/shared/events/`, `src/modules/notifications/`, `test/integration/`, `test/hard-cases/hc-05-sms-down.spec.js`, `docs/patterns/observer.md`

**Steps, as small pull requests**

**Part 1: event bus and channels**, Wed 17:30 to 20:00, branch `feature/58-events-channels`

- [ ] Build the in-process event bus. A failing subscriber must not break the publisher.
- [ ] Build simulated SMS, email and push senders with a failure switch, and the message templates.

**Part 2: subscriber**, Wed 20:00 to 20:30, branch `feature/58-subscriber`

- [ ] First write a simple direct call and commit it. Then refactor to a subscriber. Your note needs both commits.
- [ ] Create one SMS and one push for each result. Ignore repeated events.

**Part 3: retries**, Wed 20:30 to 21:30, branch `feature/58-retries`

- [ ] Commit 1: failing tests. Commit 2: code that passes. Commit 3: clean up.
- [ ] One first try plus 3 retries, then Undelivered. Save the next retry time, so it survives a restart.
- [ ] Build `GET /support/notifications`.

**Part 4: notifications integration**, Thu 15:00 to 15:30, branch `feature/58-notifications-integration`

- [ ] Start when Beshoy merges outcomes and refunds in [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46). Connect the real events.

**Part 5: hard case 5**, Thu 17:30 to 18:00, branch `feature/58-hc-05`

- [ ] Write `hc-05-sms-down.spec.js` after the first real payment in [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66).

**Part 6: observer note**, Fri 11:00, branch `feature/58-observer-note`

- [ ] Write `docs/patterns/observer.md` with the same five parts.

**Required tests and acceptance**

- [ ] One SMS and one push for each completed or failed payment
- [ ] A repeated event creates no new message
- [ ] Retries with a fake clock
- [ ] Hard case 5: the payment completes and the SMS ends Undelivered
- [ ] Every acceptance box in [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) is ticked

**If you are blocked:** Publish test events yourself. You need no real payment until the integration part.

**Done when:** Real payments create messages, hard case 5 is green, and the three TDD commits are on `main`.

**Next:** [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Settlement files and nightly reconciliation

---

### 5. [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Settlement files and nightly reconciliation

> **Objective:** Compare PayLink with each biller every night, and show support the differences.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 3.5 h | Wed 23:00 to Thu 17:30 | None |

**Requirements:** FR-26, FR-13, BR-10

**Before you start:** from teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |
| The `Money` class | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Partial PR | Wed 10:30 |
| The contracts and fakes | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Beshoy | Interface | Wed 11:00 |
| Login tokens and the role guard | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Hamza | Partial PR | Wed 15:30 |
| `applyOutcome` | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Beshoy | Interface | Thu 12:00 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The reconciliation endpoints | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy) | Thu 11:30 |
| Hard case 7 green | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) | Thu 17:30 |

**Contracts**

- You read payments through Beshoy's `PaymentQueryPort`. Never read the payment tables directly.
- For an Unknown payment, send the proven result to `applyOutcome`. Only flag finished payments.

**Files and folders:** `src/modules/reconciliation/`, `mocks/`, `src/modules/reconciliation/domain/`, `src/modules/reconciliation/application/`, `test/integration/`, `test/hard-cases/hc-07-settlement-difference.spec.js`

**Steps, as small pull requests**

**Part 1: settlement import**, Wed 23:00 to Thu 09:30, branch `feature/61-settlement-import`

- [ ] Define a simple file format and sample files. Importing twice must not create duplicates.
- [ ] Report broken rows clearly, and use `Money` for amounts.

**Part 2: comparison and report**, Thu 09:30 to 11:30, branch `feature/61-compare-report`

- [ ] Compare the reference, bill amount (without our fee) and status.
- [ ] Add the nightly schedule in Cairo time, and the three report endpoints.

**Part 3: reconciliation integration and hard case 7**, Thu 16:30 to 17:30, branch `feature/61-reconciliation-integration-hc-07`

- [ ] Start when Beshoy merges `applyOutcome` in [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46).
- [ ] Unknown and listed: Completed. Unknown and missing from the final file: Failed, then Refunded.
- [ ] Write `hc-07-settlement-difference.spec.js`.

**Required tests and acceptance**

- [ ] Valid, broken and repeated files
- [ ] Each result type
- [ ] The nightly job starts by itself
- [ ] Hard case 7: a Failed payment listed as paid is flagged, and its state does not change
- [ ] Every acceptance box in [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) is ticked

**If you are blocked:** Use the fake `PaymentQueryPort`. The whole comparison works without real payments.

**Done when:** A nightly or manual run creates a report, and hard case 7 is green.

**Next:** [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Outbox, RabbitMQ and worker (event-driven evolution)

---

### 6. [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Outbox, RabbitMQ and worker (event-driven evolution)

> **Objective:** Move Notifications and Reconciliation from in-process events to RabbitMQ and a separate worker.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 4 points | 4.5 h | Thu 11:30 to Fri 15:00 | Continues **Observer**, now across two processes |

**Requirements:** Brief 3.4 architecture and asynchronous flow, FR-22, FR-26

**Before you start:** your own [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The migrations for your tables | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Migration | Wed 13:00 |
| The first full payment and the tag `monolith-baseline` | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Merge gate | Thu 17:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The broker and worker test results | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Fri 14:30 |
| ADR-002 | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 15:00 |

**Contracts**

- `EventPublisher.publish(tx, event)` stays the same. Only its adapter changes, so payment code is untouched.
- Topic exchange `paylink.events`. A message may arrive twice.

**Files and folders:** `src/shared/events/`, `compose.yaml`, `src/worker.js`, `package.json`, `src/modules/notifications/`, `src/modules/reconciliation/`, `test/integration/`, `docs/adr/ADR-002-module-communication.md`

**Steps, as small pull requests**

**Part 1: outbox, RabbitMQ and worker**, Thu 11:30 to 14:30, branch `feature/72-outbox-broker`

- [ ] Build this on a branch on Thursday, from late morning. **Merge it only after the tag `monolith-baseline`**, so the monolith version is kept.
- [ ] Save events to `outbox_events` in the payment transaction. A relay sends them to RabbitMQ.
- [ ] Add the RabbitMQ container, the queues, and one queue for messages that always fail.
- [ ] Add `src/worker.js`. It has no public endpoints and does not run migrations.

**Part 2: move consumers**, Thu 20:00 to 21:00, branch `feature/72-move-consumers`

- [ ] Move Notifications first, then Reconciliation. Keep their business code unchanged.
- [ ] Confirm a message only after it is saved. Run the nightly schedule in one place only.

**Part 3: broker tests**, Fri 13:00 to 14:30, branch `feature/72-broker-tests`

- [ ] Test a broker restart, a worker restart, a repeated message and one that always fails.

**Part 4: ADR-002**, Fri 14:30 to 15:00, branch `feature/72-adr-002`

- [ ] Write `ADR-002-module-communication.md`. Compare direct calls, in-process events, a broker and separate services.

**Required tests and acceptance**

- [ ] A rolled-back payment leaves no event
- [ ] Payments still work while RabbitMQ is down
- [ ] Messages wait while the worker is stopped, then go out
- [ ] A repeated event creates one message
- [ ] Every acceptance box in [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) is ticked

**If you are blocked:** Write the outbox, RabbitMQ setup and worker on your branch. Only the merge waits for the first payment.

**Done when:** Stopping the worker does not stop payments, and its messages go out after it restarts.

**Next:** [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Complete Docker system, CI pipeline and coverage

---

### 7. [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Complete Docker system, CI pipeline and coverage

> **Objective:** Start everything with one command, and check every push automatically.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 2.5 points | 3.75 h | Thu 15:30 to Fri 13:00 | None |

**Requirements:** NFR-6, Brief 3.4 Docker and CI/CD

**Before you start:** your own [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| Payments connected to the real wallet | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 14:30 |
| The ElectroCo mock server | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) Beshoy | Partial PR | Wed 18:00 |
| Coverage gaps closed in Hamza's modules | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hamza | Partial PR | Thu 21:30 |
| Coverage gaps closed in Beshoy's modules | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Partial PR | Thu 23:00 |
| The three fee commits on `main` | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Merged commits | Thu 09:30 |
| The three state commits on `main` | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Beshoy | Merged commits | Wed 15:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The final coverage number | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Fri 13:00 |
| `docs/testing/tdd-evidence.md` | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza) | Fri 13:00 |
| All 7 containers running together | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Thu 23:00 |

**Contracts**

- 7 containers: API, worker, database, RabbitMQ and 3 mocks.
- `/health` stays as it is. `/health/ready` checks the database and broker.

**Files and folders:** `.github/workflows/ci.yml`, `jest.config.js`, `Dockerfile`, `mocks/Dockerfile`, `.dockerignore`, `src/health.controller.js`, `src/health.spec.js`, `src/worker.js`, `compose.yaml`, `.env.example`, `src/modules/notifications/`, `src/modules/reconciliation/`, `src/modules/biller-integration/aquaco/`, `src/modules/biller-integration/topupnet/`, `src/modules/biller-integration/callbacks/`, `docs/testing/`, `docs/testing/tdd-evidence.md`

**Steps, as small pull requests**

**Part 1: CI tests and coverage**, Thu 15:30 to 16:30, branch `feature/79-ci-tests-coverage`

- [ ] Run unit, API, integration and hard-case tests on every push. Keep the two existing job names.
- [ ] Fail below 70% line coverage on the `domain` and `application` folders.
- [ ] Merge this before the broker work. It protects `main` for everyone.

**Part 2: images and Compose**, Thu 21:00 to 23:00, branch `feature/79-images-compose`

- [ ] Use one image for the API and worker, and one for the mocks. Run as a normal user.
- [ ] Add all 7 containers to `compose.yaml`, with health checks for the start order.
- [ ] Build images on every push, tagged with the commit.
- [ ] Tell Beshoy when the full system starts. The v2 freeze needs it.

**Part 3: coverage and TDD evidence**, Fri 12:00 to 13:00, branch `feature/79-coverage-tdd-evidence`

- [ ] Fill the coverage gaps in your own modules.
- [ ] Write `docs/testing/tdd-evidence.md` with the three commits for fees, payment states and retries.
- [ ] Confirm the final coverage with both teammates, then send the number to Hamza.

**Required tests and acceptance**

- [ ] A temporary failing test turns CI red
- [ ] `docker compose up` starts 7 healthy containers
- [ ] `/health/ready` fails when the database stops, and recovers
- [ ] Coverage above 70%
- [ ] Every acceptance box in [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) is ticked

**If you are blocked:** CI and coverage need no business code. Set them up with the tests that already exist.

**Done when:** One command starts 7 healthy containers, and CI tests, measures and builds every push.

**Next:** [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Deployment, rollback, clean-clone check and final tag

---

### 8. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Deployment, rollback, clean-clone check and final tag

> **Objective:** Deploy automatically from `main`, prove that you can roll back, and create the version the TA grades.

| Priority | Complexity | Estimated time | Planned | Design pattern |
| --- | --- | --- | --- | --- |
| High | 1 point | 3.75 h | Thu 23:00 to Fri 17:00 | None |

**Requirements:** Brief 4 pipeline, deployment comparison and final tag

**Before you start:** your own [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79). From teammates, only these parts:

| You need | From | Type | Expected |
| --- | --- | --- | --- |
| The README with two commands | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) Hamza | Document | Thu 23:00 |
| ElectroCo v2 active on `main` | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) Beshoy | Merge gate | Fri 10:00 |
| The finished grading checklist | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) Hamza | Release gate | Fri 16:30 |

**Deliver to unblock others:** 

| When you merge | These can continue | Planned |
| --- | --- | --- |
| The clean-clone result | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 10:30 |
| Diagrams that match the code | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) | Fri 11:30 |
| Ahmed Ali's prompt log | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 16:00 |
| The pipeline and deployment section | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 16:00 |
| The green `final` tag | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) | Fri 17:00 |

**Contracts**

- Only `main` deploys, and only after all checks pass.
- Use images tagged with the commit, so a rollback means starting the previous tag.

**Files and folders:** `.github/workflows/ci.yml`, `scripts/deploy.sh`, `docs/deployment/rollback.md`, `scripts/`, `docs/deployment/comparison.md`, `docs/deployment/README.md`, `docs/report/deployment.md`, `docs/design/`, `docs/prompt-log/ahmed-ali.md`

**Steps, as small pull requests**

**Part 1: deployment and rollback**, Thu 23:00 to Fri 09:30, branch `feature/108-deploy-rollback`

- [ ] Register the self-hosted runner on one laptop on **Wednesday**. Do not leave this for Friday.
- [ ] Deploy after a green build on `main`, then check `/health/ready`.
- [ ] Write the rollback steps and do one real rollback.

**Part 2: clean clone check**, Fri 10:00 to 10:30, no pull request

- [ ] In an empty folder, follow the README exactly and pay once through each biller. Record the result as a comment on [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108).

**Part 3: diagrams**, Fri 11:00 to 11:30, branch `feature/108-diagrams`

- [ ] Update the diagrams in `docs/design/` to match the code, including the broker and worker.

**Part 4: deployment documents**, Fri 15:00 to 16:00, branch `feature/108-deployment-docs`

- [ ] Write the one-page comparison: our laptop, a virtual machine and a managed container service. Cover cost, scaling and risk.
- [ ] Write the pipeline and deployment section for the report.
- [ ] Finish your prompt log: at least 4 entries, 2 of them fixed or rejected.

**Part 5: final tag**, Fri 16:30 to 17:00, no pull request

- [ ] Wait for Hamza's grading checklist. Then create the tag `final` on the last commit of `main`.
- [ ] Wait for CI to pass on the tag. Clone the tag once and start it.
- [ ] This is a tag, not a pull request. Nothing merges to `main` after it.

**Required tests and acceptance**

- [ ] A merge to `main` updates the running system
- [ ] A failed health check fails the job
- [ ] One real rollback
- [ ] A clean clone starts with two commands
- [ ] Every acceptance box in [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) is ticked

**If you are blocked:** Write the cloud comparison and prepare the runner. Both can be done at any time.

**Done when:** The tag `final` points to the last commit of `main`, and its CI is green.

**Next:** you have finished your main issues. Help with the final tag and the submission.

## D. Dependencies

**You rarely need a whole issue.** An **interface**, **migration** or **partial PR** is enough to continue, even while its issue stays open. Only a **merge gate** or **release gate** means that you must really wait.

| My task | Waiting for | Teammate | Required deliverable | What I can do meanwhile | Who I unblock |
| --- | --- | --- | --- | --- | --- |
| [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) | Nobody | - | - | Start when your own earlier work is merged | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) (Hamza), [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) (Beshoy), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) (Beshoy) |
| [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** `BillerGateway` and the adapter factory | Build the mock server first | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) |
| [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (more) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Partial PR:** The `Money` class | Write contract tests with amounts as strings | Same as above |
| [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) (more) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Partial PR:** Payments connected to the real wallet | Test your part with the fake wallet | Same as above |
| [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** `BillerGateway` and the adapter factory<br/>**Interface:** The contracts and fakes | Build the mock server first<br/>Write pure rules and their unit tests | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) |
| [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (more) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Partial PR:** The `Money` class<br/>**Migration:** The migrations for your tables | Write contract tests with amounts as strings<br/>Write the domain rules with data in memory | Same as above |
| [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (more) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Partial PR:** Payments connected to the real wallet | Test your part with the fake wallet | Same as above |
| [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) (more) | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) | Beshoy | **Partial PR:** Re-query of Unknown payments | Test success and failed callbacks first | Same as above |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** The contracts and fakes<br/>**Partial PR:** The module folders and `/docs` | Write pure rules and their unit tests<br/>Write plain functions and unit tests | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy) |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (more) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Migration:** The migrations for your tables | Write the domain rules with data in memory | Same as above |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (more) | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) | Beshoy | **Partial PR:** Outcomes, events and automatic refunds | Publish test events yourself | Same as above |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (more) | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) | Hamza | **Interface:** `AccountsPort.getContact` | Use the fake `AccountsPort` | Same as above |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) (more) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Merge gate:** The first full payment and the tag `monolith-baseline` | Write the code and tests on your branch | Same as above |
| [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Migration:** The migrations for your tables<br/>**Partial PR:** The `Money` class | Write the domain rules with data in memory<br/>Write contract tests with amounts as strings | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) (Beshoy), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy) |
| [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (more) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) | Beshoy | **Interface:** The contracts and fakes | Write pure rules and their unit tests | Same as above |
| [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (more) | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) | Hamza | **Partial PR:** Login tokens and the role guard | Build the endpoint and add the guard last | Same as above |
| [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (more) | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) | Beshoy | **Interface:** `applyOutcome` | Use the fake `PaymentOutcomePort` | Same as above |
| [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | Hamza | **Migration:** The migrations for your tables | Write the domain rules with data in memory | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) (more) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Merge gate:** The first full payment and the tag `monolith-baseline` | Write the code and tests on your branch | Same as above |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | Beshoy | **Partial PR:** Payments connected to the real wallet<br/>**Partial PR:** Coverage gaps closed in Beshoy's modules | Test your part with the fake wallet<br/>Close the gaps in your own modules | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) (Hamza), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) (Beshoy), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (more) | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) | Beshoy | **Partial PR:** The ElectroCo mock server | Build the image with the AquaCo and TopUpNet mocks | Same as above |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (more) | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) | Hamza | **Partial PR:** Coverage gaps closed in Hamza's modules | Close the gaps in your own modules | Same as above |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (more) | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | Hamza | **Merged commits:** The three fee commits on `main` | Collect the other two features | Same as above |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) (more) | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) | Beshoy | **Merged commits:** The three state commits on `main` | Collect the other two features | Same as above |
| [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | Hamza | **Document:** The README with two commands<br/>**Release gate:** The finished grading checklist | Test the deployment<br/>Try the tagging steps with a test tag name, then delete it | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) (Beshoy), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) (Hamza) |
| [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) (more) | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | Beshoy | **Merge gate:** ElectroCo v2 active on `main` | Try the README on the version before v2 | Same as above |

## E. Daily schedule

The times come from the real dependencies. Review time is included: about 15 minutes in most half-days. **Tell the group when you are more than 1 hour late.**

| When | Work on, in this order | Merged by the end | Checkpoint |
| --- | --- | --- | --- |
| **Wed 16**, morning<br/>09:00 to 13:00 | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) packages<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) test setup<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) PostgreSQL tests<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) settings<br/>[#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock<br/>Join the decisions call at 09:00 | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) packages<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) test setup<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) PostgreSQL tests<br/>[#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) settings | None |
| **Wed 16**, afternoon<br/>14:00 to 18:00 | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock<br/>[#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo adapter<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet adapter<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) event bus and channels | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock<br/>[#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo adapter<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet adapter | **C1** Foundation merged (14:30) |
| **Wed 16**, evening<br/>19:00 to 23:00 | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) event bus and channels<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) subscriber<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) retries<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) callbacks<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) settlement import<br/>Register the deployment runner. 30 min buffer | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) callbacks<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) event bus and channels<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) subscriber<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) retries | **C2** Modules work alone (23:00) |
| **Thu 17**, morning<br/>09:00 to 13:00 | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) settlement import<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) comparison and report<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) outbox, RabbitMQ and worker | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) settlement import<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) comparison and report | None |
| **Thu 17**, afternoon<br/>14:00 to 18:00 | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) outbox, RabbitMQ and worker<br/>[#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo integration<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) notifications integration<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) CI tests and coverage<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) reconciliation integration and hard case 7<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) hard case 5<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet integration | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo integration<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) notifications integration<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) hard case 5<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) reconciliation integration and hard case 7<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) outbox, RabbitMQ and worker<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) CI tests and coverage | **C3** First real payment (17:30) |
| **Thu 17**, evening<br/>19:00 to 23:00 | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet integration<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) hard case 6<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) move consumers<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) images and Compose<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) deployment and rollback<br/>No buffer here. Ask for help early | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet integration<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) hard case 6<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) move consumers<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) images and Compose | **C4** All 8 hard cases green (20:00)<br/>**C5** Full system runs (23:00) |
| **Fri 18**, morning<br/>08:00 to 13:00 | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) deployment and rollback<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) clean clone check<br/>[#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) adapter note<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) observer note<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) diagrams<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) coverage and TDD evidence<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) broker tests | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) adapter note<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) observer note<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) coverage and TDD evidence<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) deployment and rollback<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) clean clone check<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) diagrams | **C6** ElectroCo v2 merged (10:00)<br/>**C7** Demo recorded (11:30) |
| **Fri 18**, afternoon<br/>14:00 to 18:00 | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) broker tests<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) ADR-002<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) deployment documents<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) final tag<br/>15 min buffer | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) broker tests<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) ADR-002<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) deployment documents<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) final tag | **C8** Final tag (17:00)<br/>**C9** Submitted (17:30) |

**If you fall behind, in this order**

1. **Thursday evening is the tightest part of the whole plan.** If the integration parts are late, finish hard cases 5, 6 and 7 before the broker.
2. If the full system does not run by Thursday 23:00, finish it first on Friday. ElectroCo v2 waits for it.
3. Ask Hamza to help test the Compose file. Hamza has the most free time on Friday morning.
4. Skip [#141](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/141) and the email channel. Never cut hard cases 5 to 7, the broker, deployment or the final tag.

**From Saturday 19 December:** Practise adding a notification channel with a test in 20 minutes. Then swap: try a fee rule and a new biller.

## F. Handoffs

Send a message when the pull request is **merged**, not when it is opened. Start it with the issue number.

| When this is merged | Planned | Tell, and what they can continue |
| --- | --- | --- |
| The packages pull request ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)) | Wed 10:30 | **Hamza:** [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>**Beshoy:** [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) |
| Jest and ESLint covering `mocks/` and `test/` ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)) | Wed 11:00 | **Beshoy:** [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) |
| Database access for tests, locally and in CI ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)) | Wed 12:00 | **Hamza:** [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) |
| The settings for addresses, timeouts and keys ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)) | Wed 12:30 | **Beshoy:** [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) |
| The reconciliation endpoints ([#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61)) | Thu 11:30 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| AquaCo payments working end to end ([#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52)) | Thu 15:00 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| SMS and push for real payments ([#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58)) | Thu 15:30 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) |
| Hard case 7 green ([#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61)) | Thu 17:30 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| Hard case 5 green ([#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58)) | Thu 18:00 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| TopUpNet payments working end to end ([#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54)) | Thu 19:30 | **Beshoy:** [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| Hard case 6 green ([#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54)) | Thu 20:00 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) |
| All 7 containers running together ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)) | Thu 23:00 | **Beshoy:** [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)<br/>**Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The clean-clone result ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)) | Fri 10:30 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134)<br/>**Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The Adapter note ([#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52)) | Fri 11:00 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| The Observer note ([#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58)) | Fri 11:00 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| Diagrams that match the code ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)) | Fri 11:30 | **Beshoy:** [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) |
| The final coverage number ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)) | Fri 13:00 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| `docs/testing/tdd-evidence.md` ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)) | Fri 13:00 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| The broker and worker test results ([#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)) | Fri 14:30 | **Hamza:** [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) |
| ADR-002 ([#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)) | Fri 15:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| Ahmed Ali's prompt log ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)) | Fri 16:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The pipeline and deployment section ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)) | Fri 16:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |
| The green `final` tag ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)) | Fri 17:00 | **Hamza:** [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) |

**Example messages for the most important handoffs**

> **To Hamza and Beshoy:** Packages are on `main` ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)). Run `npm ci`. Ask me if you need another package, and please do not edit `package.json`.

> **To Beshoy:** Tests in `test/` and `mocks/` now run ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)).

> **To Hamza:** Database tests work ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)). Start the database with `compose.dev.yaml`. You can test the migrations.

> **To Beshoy:** AquaCo works end to end ([#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52)). You can finish hard case 3 and the outage test.

> **To Beshoy:** SMS and push work for real payments ([#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58)). Check the SMS in hard case 3.

> **To Beshoy:** Hard cases 5, 6 and 7 are green ([#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61)). My side is ready for the v2 freeze.

> **To Beshoy and Hamza:** All 7 containers start with one command ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)). Beshoy: life cycle check. Hamza: test the README.

> **To Beshoy and Hamza:** The clean clone works with the README ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)). Beshoy: final review. Hamza: record the demo.

> **To Hamza:** Final coverage is ___% ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)), CI run: ___. Use this in the testing section.

> **To Hamza:** The deployment section, comparison and diagrams are merged ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)). The report has everything from me.

> **To Hamza:** The tag `final` is on the last commit and CI is green ([#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)). Please upload the PDF.

**If you are blocked for more than 30 minutes,** write: what you need, from which issue, and what you are doing meanwhile.

## G. Final checklist

**Implementation**

- [ ] [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Foundation: packages, test setup, settings and PostgreSQL
- [ ] [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock, adapter and integration (Adapter pattern)
- [ ] [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet mock, adapter and callbacks
- [ ] [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Event bus and notifications with retries (Observer pattern, TDD)
- [ ] [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Settlement files and nightly reconciliation
- [ ] [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Outbox, RabbitMQ and worker (event-driven evolution)
- [ ] [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Complete Docker system, CI pipeline and coverage
- [ ] [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Deployment, rollback, clean-clone check and final tag

**Tests**

- [ ] Unit tests for your modules, with their `domain` and `application` code above 70%
- [ ] Integration tests against the API and a real PostgreSQL database
- [ ] Hard cases 5, 6 and 7 green in CI

**Patterns, ADR and AI log**

- [ ] Notes for Adapter and Observer: problem, code before, AI prompt and answer, critique, final code
- [ ] ADR-002, module communication, with at least 2 options compared
- [ ] TDD feature: Notification retries, with three commits in the right order on `main`
- [ ] Prompt log: at least 4 entries, 2 of them fixed or rejected, in `docs/prompt-log/ahmed-ali.md`, with one pipeline or ADR entry

**Evidence for your grade**

- [ ] Links to the three retry commits
- [ ] Hard cases 5, 6 and 7 green in CI
- [ ] A pipeline run that deployed, with its health check
- [ ] The recorded rollback, and coverage above 70%
- [ ] Your commits come from your own GitHub account

**Pull requests and reviews**

- [ ] All your pull requests are merged or explained
- [ ] You reviewed the pull requests from Beshoy
- [ ] The contracts in [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) have approval from all of you

**Report and demo**

- [ ] Pipeline description and rollback step
- [ ] One-page comparison: local, virtual machine, managed containers
- [ ] Demo: Show the pipeline deploying a new version. Record this scene early

**Individual discussion (10 points, from 19 December)**

- [ ] You can start the project and find each module
- [ ] You can explain every file you committed, and all three ADRs
- [ ] Practise adding a notification channel with a test in 20 minutes. Then swap: try a fee rule and a new biller.

[Back to the shared roadmap](README.md)
