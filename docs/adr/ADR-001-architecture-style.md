# ADR-001: Hexagonal modular monolith

**Status:** Accepted. Approved by the team in [#147](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/147).

## Situation

PayLink moves money between a wallet and several billers. Three things shape the design:

- **Money must stay consistent.** Holding money, saving the payment and writing the audit log must all succeed or all fail (FR-5, FR-12, FR-25).
- **Billers are different and they change.** One uses JSON, one uses XML, and one answers later. ElectroCo will also replace its API. A biller change must not touch payment code (FR-15, NFR-4).
- **The team is small.** Three students build and run everything in a few days, on one laptop.

## Options

| | Layered monolith | Hexagonal modular monolith | Microservices |
| --- | --- | --- | --- |
| **Idea** | One app, split into controllers, services and repositories | One app, split into business modules. Outside systems connect through interfaces | One small app for each business area |
| **Money consistency** | Easy. One database transaction | Easy. One database transaction | Hard. It needs several steps and a way to undo them |
| **Changing a biller** | Risky. Any service can call biller code | Safe. Only one adapter folder changes | Safe. Only one service changes |
| **Parallel work** | Hard. Everyone edits the same layers | Good. Each module has one owner | Good, after a lot of setup |
| **Running it** | One container | One container, plus a worker later | Many containers, networks and logs |
| **Scaling** | The whole app | The whole app, and the worker separately | Each service separately |

## Decision

We build **one application made of 9 modules, with hexagonal boundaries**.

- Modules use each other only through the interfaces in `src/shared/contracts/ports.js`.
- Business rules go in `domain/` and do not know NestJS, HTTP or SQL. Outside systems stay in `adapters/`.
- Modules share one database, but each table has one writing module. [ADR-003](ADR-003-data-ownership.md) explains this.

We did not choose the layered style because nothing in it keeps biller details out of payment code. We did not choose microservices because they would turn one safe transaction into several steps that can fail in the middle. They would also cost time that we need for the payment rules.

## What we accept

- **More files.** A simple feature still needs an interface, a token and wiring.
- **Boundaries are only a rule.** JavaScript does not stop someone from importing a file inside another module. We depend on code review.
- **One failure can affect everything.** A crash or a memory leak in one module stops the whole API.
- **We cannot scale one module alone.** If payments are slow, we must copy the whole API.
- **One shared database** is a single point of failure, and migrations need agreement.

## When to look again

Split a module out when it needs its own scaling or its own team. Notifications and Reconciliation come first, because they can run later without holding money. They move to a worker in [#72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72), which ADR-002 will explain.
