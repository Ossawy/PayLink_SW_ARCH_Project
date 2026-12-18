# TDD Evidence

PayLink preserves full commit history via merge commits (no squash or rebase) so graders can check out each Red commit and confirm the tests fail before implementation, pass on the Green commit, and stay green after refactoring.

## 1. Fee Rules & Strategy Pattern (Hamza — Issue #31)

| Step | Commit | Summary |
| --- | --- | --- |
| **Red (failing test)** | `9a09e76` | `test(fees): define pricing and commission behavior` — adds failing unit specs for fixed, percentage, tiered, promotion, and commission rules. |
| **Green (implementation)** | `22d195a` | `feat(fees): calculate exact fees and commissions` — implements exact `Money` pricing logic to pass all specs. |
| **Refactor (cleanup)** | `81efc93` | `refactor(fees): use pricing strategies` — extracts clean Strategy classes (`Fixed`, `Percentage`, `Tiered`) without weakening tests. |

## 2. Payment Life Cycle & State Pattern (Beshoy — Issue #38)

| Step | Commit | Summary |
| --- | --- | --- |
| **Red (failing test)** | `b47344f` | `test: define the nine allowed payment transitions (#38)` — adds failing unit specs covering all 8 official states, 9 legal transitions, and forbidden transitions. |
| **Green (implementation)** | `4fba421` | `feat: allow only valid payment transitions with simple conditions (#38)` — implements transition validation to pass the suite. |
| **Refactor (cleanup)** | `b5ae9e4` | `refactor: use one class for each payment state (#38)` — refactors transition rules into the State pattern (`payment-states.js`). |

## 3. Notification Retries (Ahmed Ali — Issue #58)

| Step | Commit | Summary |
| --- | --- | --- |
| **Red (failing test)** | `c2dd048` | `test(notifications): add failing retry, fake clock and support list tests (#58)` — adds failing specs for 1 initial attempt + 3 configured retries, fake clock scheduling, `Undelivered` terminal state, and `GET /support/notifications`. |
| **Green (implementation)** | `fa42729` | `feat(notifications): retry failed messages three times and add support list API (#58)` — implements persistent retry scheduling and the support notification endpoint. |
| **Refactor (cleanup)** | `87d2cf5` | `refactor(notifications): separate delivery failure recording from the attempt flow (#58)` — extracts failure recording from the attempt flow while keeping all tests green. |

## Additional TDD Feature: Settlement & Reconciliation (Ahmed Ali — Issue #61)

| Step | Commit | Summary |
| --- | --- | --- |
| **Red (failing test)** | `a80c652` | `test(reconciliation): add failing unit, API, integration and HC-07 tests (#61)` |
| **Green (implementation)** | `96ff5ab` | `feat(reconciliation): implement settlement import, comparison, reports and Cairo schedule (#61)` |
| **Refactor (cleanup)** | `7c5ecda` | `refactor(reconciliation): assert run response body and clean unused import in controller spec (#61)` |

## Verification Gate

- CI runs `npm test -- --coverage` on every push in **Node checks** against PostgreSQL 17 and RabbitMQ, publishes the domain & application coverage table to the GitHub Actions job summary, uploads the full report as `coverage-report`, and enforces a strict **> 70%** (`70.01%`) global line coverage threshold.
