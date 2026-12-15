# PayLink Phase 2: shared roadmap

**Deadline: Friday 18 December 2026.** Our own target is **18:00**. The brief gives no hour, so Hamza asks the TA today.

[Hamza](HAMZA.md) · [Beshoy](BESHOY.md) · [Ahmed Ali](AHMED-ALI.md) · [Project board](https://github.com/users/Beshoy21/projects/2/views/1) · [All open issues](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues)

> [!IMPORTANT]
> **Open your own roadmap and start there.** Use this page for the whole picture: who waits for whom, the checkpoints and the shared rules.

PayLink lets customers and agents pay electricity, water and mobile bills from a wallet. Phase 1 gave us the requirements, the design and one working endpoint, `GET /health`. Phase 2 builds the rest. On Wednesday 16 December, when this was written, no Phase 2 code, branch or pull request existed.

**On this page:** [Team](#1-team-and-workload) · [All issues](#2-all-24-main-issues) · [Dependency diagrams](#3-dependency-diagrams) · [Critical path](#4-critical-path) · [Start now](#5-what-can-start-now) · [Checkpoints](#6-checkpoints) · [Schedule](#7-daily-schedule) · [Who waits for whom](#8-who-waits-for-whom) · [Git rules](#9-git-workflow) · [Grading](#10-grading-and-submission) · [Problems found](#11-problems-found-and-what-to-do) · [Optional work](#12-optional-work)

## 1. Team and workload

|  | Hamza | Beshoy | Ahmed Ali |
| --- | --- | --- | --- |
| **Phase 2 role** | Requirements and Product lead | Architecture lead | Quality and DevOps lead |
| **Builds** | Accounts, wallet, catalog, fees, fraud checks, audit, all migrations | Contracts, payments, ElectroCo v1 and v2 | AquaCo, TopUpNet, notifications, reconciliation, broker, Docker, CI |
| **Main issues** | 8 | 8 | 8 |
| **Complexity points** | 26 | 26 | 25 |
| **Estimated work** | about 27 hours | about 27 hours | about 28 hours |
| **TDD feature** | Fee calculation | Payment life cycle | Notification retries |
| **Hard cases** | 4 and 8 | 1, 2 and 3 | 5, 6 and 7 |
| **Patterns** | Strategy and Chain of Responsibility | State, Command and Factory | Adapter and Observer |
| **ADR** | ADR-003, data ownership | ADR-001, architecture style | ADR-002, module communication |
| **Reviews** | Ahmed Ali | Hamza | Beshoy |

## 2. All 24 main issues

In execution order for each person. **Board** is the order number and column on the [project board](https://github.com/users/Beshoy21/projects/2/views/1). **Main part** is when the code should be merged. Some issues stay open longer, for tests or documents.

### Hamza

|  | Issue | Points | Board | Main part | Last part |
| --- | --- | --- | --- | --- | --- |
| 1 | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Foundation: decisions, Money and database | 3 | 1, **Ready** | Wed 14:30 | Thu 21:30 |
| 2 | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Accounts, login, roles and audit log | 5 | 4, Backlog | Thu 11:30 | Thu 11:30 |
| 3 | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) Wallet, ledger, holds and releases | 6 | 8, Backlog | Wed 22:00 | Wed 22:00 |
| 4 | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Fees, promotions and commissions (Strategy pattern, TDD) | 4 | 12, Backlog | Thu 16:30 | Thu 22:00 |
| 5 | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Fraud checks and payment limits (Chain of Responsibility) | 4 | 13, Backlog | Thu 14:30 | Thu 22:30 |
| 6 | [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Biller catalog | 2 | 14, Backlog | Thu 15:00 | Thu 16:00 |
| 7 | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hard cases 4 and 8, money tests, client and load test | 2 | 20, Backlog | Thu 21:30 | Fri 15:00 |
| 8 | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) README, final report, demo and submission | 0 | 24, Backlog | Fri 17:30 | Fri 17:30 |

### Beshoy

|  | Issue | Points | Board | Main part | Last part |
| --- | --- | --- | --- | --- | --- |
| 1 | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) Foundation: shared contracts, app skeleton and biller interface | 3 | 2, **Ready** | Wed 12:30 | Fri 12:30 |
| 2 | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Payment life cycle, history and lookup (State pattern, TDD) | 3 | 5, Backlog | Thu 09:30 | Fri 10:30 |
| 3 | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) ElectroCo v1, its mock, and bill inquiry | 4 | 6, Backlog | Wed 20:00 | Wed 20:00 |
| 4 | [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) Payment creation, idempotency and agent payments | 5.5 | 9, Backlog | Thu 12:30 | Thu 12:30 |
| 5 | [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Biller dispatch, outcomes, refunds and Unknown re-query (Command pattern) | 7.5 | 15, Backlog | Thu 16:30 | Fri 11:00 |
| 6 | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Integrated payment flow, hard cases 1-3 and API tests | 0 | 17, Backlog | Thu 23:00 | Thu 23:00 |
| 7 | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) ElectroCo API v2 change request | 3 | 21, Backlog | Fri 10:00 | Fri 10:00 |
| 8 | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Architecture analysis, pattern table, OpenAPI and final review | 0 | 23, Backlog | Fri 15:00 | Fri 15:00 |

### Ahmed Ali

|  | Issue | Points | Board | Main part | Last part |
| --- | --- | --- | --- | --- | --- |
| 1 | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Foundation: packages, test setup, settings and PostgreSQL | 1.5 | 3, **Ready** | Wed 12:30 | Wed 12:30 |
| 2 | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) AquaCo mock, adapter and integration (Adapter pattern) | 3 | 7, Backlog | Thu 15:00 | Fri 11:00 |
| 3 | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) TopUpNet mock, adapter and callbacks | 4 | 10, Backlog | Thu 20:00 | Thu 20:00 |
| 4 | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Event bus and notifications with retries (Observer pattern, TDD) | 5 | 11, Backlog | Thu 18:00 | Fri 11:00 |
| 5 | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Settlement files and nightly reconciliation | 4 | 16, Backlog | Thu 17:30 | Thu 17:30 |
| 6 | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Outbox, RabbitMQ and worker (event-driven evolution) | 4 | 18, Backlog | Fri 14:30 | Fri 15:00 |
| 7 | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Complete Docker system, CI pipeline and coverage | 2.5 | 19, Backlog | Thu 23:00 | Fri 13:00 |
| 8 | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Deployment, rollback, clean-clone check and final tag | 1 | 22, Backlog | Fri 17:00 | Fri 17:00 |

Points measure code complexity. Issues with 0 points are tests and documents, but they still take hours.

## 3. Dependency diagrams

**Colors:** blue is Hamza, green is Beshoy, orange is Ahmed Ali.

### Official order on GitHub

These arrows are the "blocked by" links on the issues.

```mermaid
flowchart LR
  subgraph Hamza["Hamza"]
    i8["#8 Foundation"]
    i21["#21 Accounts"]
    i24["#24 Wallet"]
    i31["#31 Fees"]
    i35["#35 Fraud checks and payment limits"]
    i29["#29 Biller catalog"]
    i100["#100 Hard cases 4 and 8"]
    i132["#132 README"]
  end
  subgraph Beshoy["Beshoy"]
    i12["#12 Foundation"]
    i38["#38 Payment life cycle"]
    i41["#41 ElectroCo v1"]
    i44["#44 Payment creation"]
    i46["#46 Biller dispatch"]
    i66["#66 Integrated payment flow"]
    i101["#101 ElectroCo API v2 change request"]
    i134["#134 Architecture analysis"]
  end
  subgraph AhmedAli["Ahmed Ali"]
    i7["#7 Foundation"]
    i52["#52 AquaCo mock"]
    i54["#54 TopUpNet mock"]
    i58["#58 Event bus and notifications with retries"]
    i61["#61 Settlement files and nightly reconciliation"]
    i72["#72 Outbox"]
    i79["#79 Complete Docker system"]
    i108["#108 Deployment"]
  end
  i8 --> i21
  i12 --> i21
  i12 --> i38
  i7 --> i41
  i12 --> i41
  i7 --> i52
  i12 --> i52
  i21 --> i24
  i38 --> i44
  i7 --> i54
  i12 --> i54
  i8 --> i58
  i12 --> i58
  i8 --> i31
  i12 --> i31
  i8 --> i35
  i12 --> i35
  i8 --> i29
  i12 --> i29
  i44 --> i46
  i8 --> i61
  i12 --> i61
  i24 --> i66
  i29 --> i66
  i31 --> i66
  i35 --> i66
  i41 --> i66
  i46 --> i66
  i58 --> i72
  i7 --> i79
  i24 --> i100
  i29 --> i100
  i31 --> i100
  i35 --> i100
  i66 --> i101
  i79 --> i108
  i66 --> i134
  classDef hamza fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef beshoy fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ahmed fill:#ffedd5,stroke:#ea580c,color:#431407
  class i8,i21,i24,i31,i35,i29,i100,i132 hamza
  class i12,i38,i41,i44,i46,i66,i101,i134 beshoy
  class i7,i52,i54,i58,i61,i72,i79,i108 ahmed
```

### Until the first real payment

This shows the real handoffs, part by part. **Thick arrows** pass work between teammates. **Thick borders** are critical.

```mermaid
flowchart TD
  A1a["#7 Packages"]
  A1["#7 Tests, settings, PostgreSQL"]
  H1a["#8 Decisions"]
  H1["#8 Money and tables"]
  B1a["#12 Contracts and fakes"]
  B1["#12 Skeleton and factory"]
  H2["#21 Accounts, login, audit"]
  H3["#24 Wallet and holds"]
  H5["#31 Fees and commission"]
  H6["#35 Fraud checks"]
  H4["#29 Biller list"]
  B2["#38 Payment states and history"]
  B3["#41 Inquiry and ElectroCo"]
  B4["#44 Payment creation"]
  B5["#46 Outcomes and refunds"]
  B5b["#46 Re-query"]
  A2["#52 AquaCo mock and adapter"]
  A3["#54 TopUpNet and callbacks"]
  A4["#58 Events and notifications"]
  A5["#61 Reconciliation"]
  B6["#66 First real payment"]
  A1a --> A1
  A1 ==> H1
  H1a --> H1
  H1a ==> B1a
  A1a ==> B1
  B1a --> B1
  B1 ==> H2
  H1 --> H2
  H2 --> H3
  H1 --> H5
  B1a ==> H5
  H2 --> H6
  H1 --> H4
  B1a ==> H4
  H2 ==> B2
  B1 --> B3
  H1 ==> B3
  B2 --> B4
  B3 --> B4
  B4 --> B5
  B5 --> B5b
  B1 ==> A2
  H1 ==> A2
  B1 ==> A3
  H1 ==> A3
  B1 ==> A4
  H1 ==> A4
  H2 ==> A5
  B5 --> B6
  H3 ==> B6
  H5 ==> B6
  H6 ==> B6
  H4 ==> B6
  classDef hamza fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef beshoy fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ahmed fill:#ffedd5,stroke:#ea580c,color:#431407
  class H1a,H1,H2,H3,H5,H6,H4 hamza
  class B1a,B1,B2,B3,B4,B5,B5b,B6 beshoy
  class A1a,A1,A2,A3,A4,A5 ahmed
  classDef crit stroke-width:4px
  class A1a,A1,H1a,H1,B1a,B1,H2,H3,B5,B6 crit
```

### From the first payment to submission

```mermaid
flowchart TD
  B5["#46 Outcomes and refunds"]
  B6["#66 First real payment"]
  B5b["#46 Re-query"]
  Ha["#31, #35, #29 Admin endpoints"]
  A2i["#52 AquaCo payments"]
  A4i["#58 Real messages, hard case 5"]
  A5i["#61 Real reconciliation, hard case 7"]
  A3i["#54 TopUpNet payments, hard case 6"]
  B6b["#66 Hard cases 1 to 3, outage test"]
  B6c["#66 API and unit tests"]
  A6["#72 Outbox, RabbitMQ, worker"]
  A7a["#79 CI tests and coverage"]
  H7["#100 Hard cases 4 and 8, money tests, client"]
  A7["#79 Full Docker system"]
  B7["#101 Life cycle check and v2"]
  A8a["#108 Deployment, rollback, documents"]
  H8a["#132 README"]
  H7b["#100 Load test and test report"]
  A7c["#79 Final coverage, TDD links"]
  A8b["#108 Clean-clone check"]
  HN["#8, #31, #35 ADR-003 and pattern notes"]
  BN["#12, #38, #46 ADR-001 and pattern notes"]
  AN["#72, #52, #58 ADR-002 and pattern notes"]
  B8["#134 Analysis, patterns, OpenAPI"]
  B8r["#134 Final review"]
  H8b["#132 Report, demo, checklist"]
  A8c["#108 Final tag"]
  H8c["#132 Submit"]
  B5 --> B6
  B5 --> B5b
  B6 ==> A2i
  B6 ==> A4i
  B5 ==> A5i
  B6 ==> A3i
  B5b ==> A3i
  A2i ==> B6b
  A4i ==> B6b
  A3i ==> B6b
  B6 --> B6c
  Ha ==> B6c
  B5b --> B6c
  A4i --> A6
  A5i --> A6
  B6 ==> A7a
  B6 ==> H7
  Ha --> H7
  A6 --> A7
  A7a --> A7
  A7 ==> B7
  B6b --> B7
  H7 ==> B7
  A7 --> A8a
  AN --> A8a
  A7 ==> H8a
  B7 ==> H7b
  A7c ==> H7b
  A7a --> A7c
  H7 ==> A7c
  B6c ==> A7c
  H8a ==> A8b
  A8a --> A8b
  B7 ==> A8b
  B5b --> BN
  A6 --> AN
  H7b ==> B8
  BN --> B8
  HN ==> B8
  AN ==> B8
  A8b ==> B8r
  B8 --> B8r
  B8r ==> H8b
  H8b ==> A8c
  A8c ==> H8c
  classDef hamza fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef beshoy fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ahmed fill:#ffedd5,stroke:#ea580c,color:#431407
  class Ha,H7,H8a,H7b,HN,H8b,H8c hamza
  class B5,B6,B5b,B6b,B6c,B7,BN,B8,B8r beshoy
  class A2i,A4i,A5i,A3i,A6,A7a,A7,A8a,A7c,A8b,AN,A8c ahmed
  classDef crit stroke-width:4px
  class B5,B6,B6b,A6,H7,A7,B7,A8b,B8r,H8b,A8c,H8c crit
```

No diagram contains a circle, and this was checked by a script.

## 4. Critical path

If one of these is late, everyone is late:

1. [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) **packages** (Ahmed Ali), then [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) **tables** (Hamza)
2. [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) accounts, then [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) **wallet** (Hamza). At the same time: [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) contracts, [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) states, [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) creation, [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) **outcomes** (Beshoy)
3. [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) **first real payment** (Beshoy, with Hamza)
4. All 8 hard cases: [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) (everyone)
5. [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) **broker and worker**, then [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) **full Docker system** (Ahmed Ali)
6. [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) **ElectroCo v2** (Beshoy)
7. [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) clean clone, [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) final review, [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) report, [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) **final tag**, [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) submission

> [!WARNING]
> **Two places have almost no spare time:** Ahmed Ali on Thursday evening ([#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) and [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)), and Beshoy all of Thursday ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) and [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)). Check on them first when something slips.

## 5. What can start now

| Person | Start with | Beside it |
| --- | --- | --- |
| **Hamza** | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) decisions | Write the table SQL while you wait for the packages |
| **Beshoy** | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) contracts | Plain JavaScript, needs no packages |
| **Ahmed Ali** | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) packages | Then the AquaCo mock from [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) |

After the foundation, everyone works in parallel with the fakes from [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12). Only these really have to wait:

- **The first real payment** needs Hamza's wallet, fees, fraud checks and biller list.
- **The broker merge** needs the tag `monolith-baseline`.
- **The ElectroCo v2 merge** needs all 8 hard cases and the full system.

## 6. Checkpoints

| | When | Checkpoint | It is reached when |
| --- | --- | --- | --- |
| **C1** | Wed 14:30 | Foundation merged | Packages, contracts, fakes and all 23 tables are on `main` |
| **C2** | Wed 23:00 | Modules work alone | Wallet holds, payment creation with fakes, ElectroCo, AquaCo, TopUpNet and notification retries |
| **C3** | Thu 17:30 | First real payment | An ElectroCo bill is paid through the real API. Tag `monolith-baseline` |
| **C4** | Thu 20:00 | All 8 hard cases green | All 8 tests pass in CI |
| **C5** | Thu 23:00 | Full system runs | 7 healthy containers, with Notifications and Reconciliation in the worker |
| **C6** | Fri 10:00 | ElectroCo v2 merged | Tags `pre-electroco-v2` and `electroco-v2` exist. After this, only bug fixes and documents |
| **C7** | Fri 11:30 | Demo recorded | The clean clone works, and all three scenes are recorded |
| **C8** | Fri 17:00 | Final tag | Report, checklist and documents are on `main`. The tag `final` is green |
| **C9** | Fri 17:30 | Submitted | The PDF is on the course page. 30 minutes are left before our 18:00 target |

Meet for 10 minutes at each checkpoint. Each person says what is merged, what is next, and what is blocked.

**If a checkpoint is missed**

- **C3 is not reached by Thursday 17:30:** all three work on [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) until it passes.
- **C5 is not reached by Thursday 23:00:** finish it first on Friday. ElectroCo v2 then moves to the early afternoon.
- **The system does not run together by Friday 14:00:** decide together between submitting what works and submitting late. Late work loses 10% of the phase's points per day, for up to 3 days.

## 7. Daily schedule

Each roadmap has the full version. Breaks are 13:00 to 14:00 and 18:00 to 19:00. Friday starts at 08:00.

| When | Hamza | Beshoy | Ahmed Ali | Checkpoint |
| --- | --- | --- | --- | --- |
| **Wed 16**, morning | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) | [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) | - |
| **Wed 16**, afternoon | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21), [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24) | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) | **C1** Foundation merged |
| **Wed 16**, evening | [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41), [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) | [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) | **C2** Modules work alone |
| **Thu 17**, morning | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) | [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46), [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44), [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) | - |
| **Thu 17**, afternoon | [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) | **C3** First real payment |
| **Thu 17**, evening | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | **C4** All 8 hard cases green<br/>**C5** Full system runs |
| **Fri 18**, morning | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46), [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) | **C6** ElectroCo v2 merged<br/>**C7** Demo recorded |
| **Fri 18**, afternoon | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | **C8** Final tag<br/>**C9** Submitted |

**From Saturday 19 December:** individual discussions. Practise a fee rule, a new biller and a notification channel, then swap.

## 8. Who waits for whom

Read a row from left to right: "this person waits for...". Almost every item is **one part** of an issue, not the whole issue. Your own roadmap names the exact part.

| Waiting | for Hamza | for Beshoy | for Ahmed Ali |
| --- | --- | --- | --- |
| **Hamza** | - | [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)<br/>[#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)<br/>[#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)<br/>[#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) needs [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101)<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) needs [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134), [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101), [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) needs [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)<br/>[#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) needs [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)<br/>[#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) needs [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) |
| **Beshoy** | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>[#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) needs [#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29)<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) needs [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100)<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) needs [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) | - | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) needs [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)<br/>[#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41) needs [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)<br/>[#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) needs [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61)<br/>[#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) needs [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61)<br/>[#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) needs [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) |
| **Ahmed Ali** | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21)<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) needs [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) needs [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31)<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) needs [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)<br/>[#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)<br/>[#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46), [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)<br/>[#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) needs [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)<br/>[#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) needs [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)<br/>[#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) needs [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#41](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/41), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38)<br/>[#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) needs [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | - |

**The 10 handoffs that matter most**

| Part | From | To | Planned |
| --- | --- | --- | --- |
| The packages pull request ([#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7)) | Ahmed Ali | Hamza, Beshoy | Wed 10:30 |
| The contracts and fakes ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Beshoy | Hamza, Ahmed Ali | Wed 11:00 |
| The migrations for your tables ([#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8)) | Hamza | Beshoy, Ahmed Ali | Wed 13:00 |
| `BillerGateway` and the adapter factory ([#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12)) | Beshoy | Ahmed Ali | Wed 12:30 |
| Real `hold`, `capture` and `release` ([#24](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/24)) | Hamza | Beshoy | Wed 21:00 |
| `FraudPort.evaluate` with all four rules ([#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35)) | Hamza | Beshoy | Thu 14:30 |
| Outcomes, events and automatic refunds ([#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46)) | Beshoy | Ahmed Ali | Thu 12:00 |
| Payments connected to the real wallet ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Beshoy | Ahmed Ali, Hamza | Thu 14:30 |
| The first full payment and the tag `monolith-baseline` ([#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66)) | Beshoy | Ahmed Ali, Hamza | Thu 17:30 |
| All 7 containers running together ([#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79)) | Ahmed Ali | Beshoy, Hamza | Thu 23:00 |

## 9. Git workflow

- **One branch for each part.** Use `feature/<issue>-<part>`, for example `feature/24-ledger-holds`. Your roadmap lists the names.
- **Small pull requests into `main`.** Write `Part of #24`, and `Closes #24` only in the last one.
- **One approval from a teammate**, and both CI checks green: **Node checks** and **Compose smoke test**. Changes to `src/shared/contracts/` need approval from all three.
- **Reviews:** Hamza reviews Ahmed Ali, Beshoy reviews Hamza, Ahmed Ali reviews Beshoy. Answer within 30 minutes. After 2 hours, the third person reviews.
- **Merge `main` into your branch before you ask for a review.** GitHub cancels an approval after a new push, and all review comments must be resolved.
- **Create a merge commit. Never squash or rebase.** Squashing erases the TDD evidence, worth up to 10 points.
- **Merge at least twice a day.** No long personal branches.
- **Merge freeze:** from the tag `pre-electroco-v2` until `electroco-v2`, only [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) merges.

**These files have one editor. Ask that person for a change.**

| File | Editor |
| --- | --- |
| `package.json`, `package-lock.json`, `compose.yaml`, `Dockerfile`, `.github/` | Ahmed Ali |
| `src/app.module.js`, `src/shared/contracts/` | Beshoy |
| `migrations/`, `README.md`, `docs/prompt-log.md`, the final report | Hamza |

After you pull a changed migration, run `docker compose down -v`. This resets your local database and deletes its data.

## 10. Grading and submission

Every graded item has an owner.

| Graded item | Points | Lead | Issues | Contributors |
| --- | --- | --- | --- | --- |
| Working system, documented API, 8 hard cases | 10 | Beshoy | [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66), [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100), [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | All three. Hard cases: Beshoy 1, 2, 3. Hamza 4, 8. Ahmed Ali 5, 6, 7 |
| TDD evidence and coverage above 70% | 10 | Ahmed Ali | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) | One TDD feature each |
| 5 design patterns with critique | 10 | Beshoy | [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35), [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38), [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46), [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52), [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | Everyone writes the notes for their own patterns |
| ADRs, quality analysis, move to events | 10 | Beshoy | [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8), [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12), [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72), [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) | One ADR each. Ahmed Ali builds the broker and worker |
| ElectroCo v2 changes only its integration | 5 | Beshoy | [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101) | Ahmed Ali adds the settings in advance in [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) |
| Pipeline, deployment, rollback, comparison | 10 | Ahmed Ali | [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79), [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) | Beshoy reviews |
| Report, README and demo | 5 | Hamza | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | Everyone writes sections and speaks in the demo |
| Individual discussion, from 19 December | 10 | Each person | [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132) | Each person alone |

**Final submission, in this order**

| Step | Who | Planned |
| --- | --- | --- |
| Clean clone works with the README commands | Ahmed Ali | Fri 10:30 |
| Demo video recorded, 8 minutes, all three speak | Hamza directs | Fri 11:30 |
| Final review of the whole system | Beshoy | Fri 15:00 |
| Report PDF, 15 pages or fewer | Hamza | Fri 16:30 |
| Grading checklist complete | Hamza | Fri 16:30 |
| Tag `final` on the last commit of `main`, CI green | Ahmed Ali | Fri 17:00 |
| PDF uploaded, and proof saved | Hamza | Fri 17:30 |

The TA grades the tag `final`. Later commits do not count.

## 11. Problems found, and what to do

I compared the issues, the board and the repository. The issues and the board are unchanged. These points need your attention:

| Problem | Why it matters | Recommendation |
| --- | --- | --- |
| **The deadline is very tight** | Each person has about 27 to 28 hours of estimated work, and about 33 working hours until Friday 18:00. Reviews and bugs must fit in the rest. | Follow the critical path. Skip all optional work. Meet at every checkpoint, and help the person who is behind. |
| **Some issue targets are too early** | [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) and [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) are all due on Thursday by 13:00, but they need about 7.25 h. Even without counting notes and ADRs, 19 of 24 issues finish later than their target. The table below lists them. | Use the times in these roadmaps. The targets in the issues are the older plan. |
| **There are many pull requests** | The steps add up to about 89 small pull requests, and each one needs a review. | Keep the code parts separate. Combine your documents and notes into one pull request, and do the same with the three groups of admin endpoints. |
| **Some issues need each other** | #52 and #66, #54 and #66, #58 and #66, #79 and #100, #100 and #101, #108 and #132. If you wait for a whole issue to close, both people wait forever. | Wait only for the named part. Part by part, there is no circle. Leave the issue open and return to it later. |
| **The final tag cannot be finished at 14:00** | [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) has that target, but the tag needs the finished report and checklist from [#132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132). | Do the deployment in the morning. Create the tag at about 17:00. |
| **The load test needs a check from a later issue** | [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) is due on Thursday, but its load test needs the life cycle check in [#101](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/101). | Do a small trial run on Thursday night. Run the real test on Friday morning. |
| **GitHub shows #8 and #12 as unblocked** | Parts of them need the packages from [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7), and [#12](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/12) needs the decisions from [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8). | Merge the packages and decisions first, within the first 90 minutes. |
| **Squash merging is still allowed** | It would erase the TDD history we are graded on. | Hamza turns it off in the repository settings, and also in the **Protect main** ruleset. Only an admin can do this. |
| **The board is not sorted** | Its view has no saved sort, and "Points 0" makes #66, #134 and #132 look small. | Sort by the **Order** field. Use the hours in the roadmaps, not the points. |

**Issues that finish later than their target** (pattern notes and ADRs are not counted)

| Issue | Target in the issue | Planned here | Part that finishes last |
| --- | --- | --- | --- |
| [#8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) Hamza | Wed 14:00 | Wed 14:30 | seed data |
| [#7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/7) Ahmed Ali | Wed 12:00 | Wed 12:30 | settings |
| [#21](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/21) Hamza | Wed 18:00 | Thu 11:30 | verify and block accounts |
| [#38](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/38) Beshoy | Wed 18:00 | Thu 09:30 | lookup |
| [#52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) Ahmed Ali | Wed 18:00 | Thu 15:00 | AquaCo integration |
| [#44](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/44) Beshoy | Wed 23:00 | Thu 12:30 | agent payment |
| [#54](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/54) Ahmed Ali | Wed 23:00 | Thu 20:00 | hard case 6 |
| [#58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) Ahmed Ali | Thu 11:00 | Thu 18:00 | hard case 5 |
| [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31) Hamza | Thu 10:00 | Thu 16:30 | fee admin endpoints |
| [#35](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/35) Hamza | Thu 12:00 | Thu 17:00 | limit admin endpoints |
| [#29](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/29) Hamza | Thu 13:00 | Thu 16:00 | catalog admin endpoints |
| [#46](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/46) Beshoy | Thu 12:00 | Thu 16:30 | re-query |
| [#61](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/61) Ahmed Ali | Thu 15:00 | Thu 17:30 | reconciliation integration and hard case 7 |
| [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) Beshoy | Thu 19:00 | Thu 23:00 | API tests |
| [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72) Ahmed Ali | Thu 21:00 | Fri 14:30 | broker tests |
| [#79](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/79) Ahmed Ali | Thu 23:00 | Fri 13:00 | coverage and TDD evidence |
| [#100](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/100) Hamza | Thu 23:00 | Fri 15:00 | test report |
| [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108) Ahmed Ali | Fri 14:00 | Fri 17:00 | final tag |
| [#134](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/134) Beshoy | Fri 14:00 | Fri 15:00 | final review |

**Differences from the board.** The order of issues for each person is the same. I only recommend splitting some issues, so that the parts others need come first. Each roadmap explains its own changes.

## 12. Optional work

Start these **only after all 24 main issues are closed**. They earn nothing if mandatory work is missing.

| Issue | Owner | Requirement |
| --- | --- | --- |
| [#139](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/139) Optional: Show daily totals to an admin (FR-28) | Hamza | FR-28 (Could) |
| [#140](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/140) Optional: Request a refund for a completed payment (FR-27) | Beshoy | FR-27 (Could) |
| [#141](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/141) Optional: Integrate NetCo with daily CSV files | Ahmed Ali | FR-15, optional part |

The internet fee (2 EGP up to 200 EGP, 4 EGP above) is **mandatory**. It is in [#31](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/31), not here.
