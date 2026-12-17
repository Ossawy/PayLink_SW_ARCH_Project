# PayLink working agreements

## Keep PayLink easy to explain

- Choose the simplest implementation that meets the ticket, grading criteria and agreed contracts. Use a recommendation as a working default only when it resolves an existing choice without adding requirements, code or complexity. Otherwise flag it for review and continue independent work. Keep team approval separate from working defaults.
- Use descriptive names and direct control flow. Add a layer, dependency or design pattern only when the coursework requires it or it solves a current problem. Keep payment safety, validation and required tests intact.
- For each feature, give one short walkthrough in the local guide. Show the input, which code makes the decision, what gets saved and what happens if it fails. Explain why the design fits in plain language.

## Proposed Phase 2 folder structure

Follow the team roadmaps in `docs/roadmaps/`. This tree combines existing files and planned paths. Create only the parts needed for the current ticket.

```text
PayLink_SW_ARCH_Project/
├── src/
│   ├── main.js                  API startup
│   ├── app.module.js            NestJS module wiring
│   ├── health.controller.js
│   ├── health.spec.js
│   ├── worker.js                Background jobs
│   ├── modules/                 Business features
│   │   ├── accounts-wallet/
│   │   ├── audit/
│   │   ├── biller-catalog/
│   │   ├── biller-integration/
│   │   ├── fees-commissions/
│   │   ├── fraud-checks/
│   │   ├── notifications/
│   │   ├── payment-processing/
│   │   └── reconciliation/
│   └── shared/                  Code used by multiple features
│       ├── auth/
│       ├── config/
│       ├── contracts/
│       ├── database/
│       ├── errors/
│       ├── events/
│       └── money/
├── migrations/                  Database schema changes
├── scripts/                     Seed, CLI and deployment scripts
├── mocks/                       Simulated billers
├── test/
│   ├── api/
│   ├── hard-cases/
│   ├── integration/
│   └── load/
├── docs/                        Requirements, design, ADRs, roadmaps and prompt log
└── project explanation/         Local guides H1 through H8, ignored by Git
```

Keep unit specs beside the code they test. Within a module, use `domain/` for business rules, `application/` for use cases and `adapters/` for external systems as needed. For example, H1.2 can start with just `money.js` and `money.spec.js` in `src/shared/money/`.

## Astra workflow

Use Astra as Codex's name in this project. Implement directly in the current workspace using the existing plans and designs. Continue through routine implementation and verification decisions. Ask Hamza only when a critical decision needs his input.

1. Check the ticket, existing plan and teammate contracts.
2. Implement, review the diff against the quality checks below, run focused verification and fix failures within scope.
3. Update the local explanation and record outstanding dependencies.
4. Commit the reviewed changes, push the feature branch and open a draft PR or update the existing PR.

## Prompt logging for Astra handoffs

When Hamza forwards an Astra task to Sol, Sol records it directly in `docs/prompt-log.md` during the same task. No separate logging approval is needed for these handoffs. Astra includes this instruction in each brief. Other Astra discussions still require Hamza’s approval before logging.

Insert one numbered entry before the final Entry format heading. Follow the template, quote the message as received and include the exact instructions from any referenced local brief separately so the log stands on its own. Exclude secrets. Identify the model only if known. Record actual changes, affected files and verification. Leave the verdict pending if unreviewed. Link corrections to the previous entry and avoid duplicate entries on retries.

## Pull request workflow

- Follow the roadmap and ship the smallest independently reviewable change that unblocks a teammate. Implement related slices together and publish them separately when they can land in dependency order. Keep each PR green on its own base.
- Use a fresh branch from current main for independent work. If a slice needs an unmerged PR, base its draft on that branch and retarget after the parent merges. Check the resulting diff before marking it ready.
- Before pushing, verify the branch and staged files, keep unrelated changes and local guides out, and check the remote commit afterward. Include AI attribution where the coursework requires it. Preserve required TDD commits. Never push directly to main or force-push.
- Search for an open PR for the branch before creating one. Put `Part of #<issue>` in intermediate PRs and `Closes #<issue>` only on the final PR that fulfills the ticket. Include a short summary, actual verification and dependencies. Reuse the PR on subsequent pushes.
- Run focused local checks once and let hosted CI run the full suite. For docs-only changes, verify links and whitespace locally. Defer cosmetic polish and optional reports to a separate follow-up when they are outside acceptance criteria. Preserve required tests, coverage, SonarQube gates and teammate review. Fix blocking findings and track deferred nonblocking work explicitly.
- Mark drafts ready when the scope is complete and required checks pass. Leave merges to a separate request. Use a merge commit after teammate approval to preserve the coursework history.

## Feature planning

- Plan each handoff around a shared outcome. Identify the scope, dependencies, acceptance criteria and smallest useful verification before implementation.
- Keep local explanations in `project explanation/H<number>/` with a feature README and one Markdown guide per phase. Keep this directory ignored and out of commits.
- Check the relevant ticket, roadmap, requirements and design before changing shared behavior. Flag conflicts and distinguish proposals in section 9 of `docs/requirements.md` from approved rules.
- Apply the following guidance only to work in scope. Check the relevant package manifest first. The roadmap includes planned dependencies. Do not scaffold services or install packages just because they appear here.

## NestJS and JavaScript

- Keep the modular monolith and hexagonal boundaries. Controllers translate HTTP, application services coordinate use cases, domain code enforces rules, and adapters handle PostgreSQL, billers and messaging.
- Export only the providers other modules need. Use [Nest providers and explicit injection tokens](https://docs.nestjs.com/fundamentals/custom-providers) for ports. The JavaScript and Babel setup has no TypeScript constructor metadata. Keep relative ESM imports explicit with `.js`.
- Validate untrusted inputs at runtime, including callbacks and worker messages. Allowlist writable fields. Use guards for route access and check resource ownership inside the use case. Derive actor identity from authenticated context.
- Keep errors predictable across endpoints. Map domain failures to stable HTTP responses at the boundary. Keep internal errors, secrets and raw provider responses out of client responses. Update API contracts when behavior changes.

## Payments and PostgreSQL

- Use exact EGP decimals and string amounts across HTTP, messages and persistence. Use the shared Money type when available. Never convert amounts through JavaScript Number. Apply the agreed rounding rule once per final monetary result.
- Only the owning module writes its tables. Pass the [same transaction client](https://node-postgres.com/features/transactions) through participating ports. Commit related payment, hold, ledger, audit and outbox changes together. Roll back on failure and release the client on every path.
- Parameterize SQL. Protect concurrent balance and limit checks with appropriate locks or atomic updates. Enforce uniqueness in PostgreSQL for logical operations. A replay must never cause a second debit, commission or hold release.
- When a financial change touches multiple modules, trace the whole transaction before review. List the tables and rows touched in order, including locks PostgreSQL takes for foreign keys and audit inserts. Check competing flows for incompatible locks and keep the lock modes needed to protect balances and limits.
- Test different operations that can touch the same account at the same time. Use real module adapters, a disposable PostgreSQL database and separate transactions. Cover payment versus top-up when either path changes. Check that both valid operations succeed, balances and holds reconcile, and every money movement has one ledger entry and one audit record.
- Keep network calls outside database transactions. An uncertain biller response keeps funds held. Query the existing reference before considering another dispatch. Follow `docs/design/05-payment-state.puml` for transitions.
- Use versioned migrations, run them from the API only, and keep seeds repeatable. Review cross-module constraints with table owners. Preserve existing data and applied migration history.

## RabbitMQ and background workers

- For the planned outbox workflow in #72, store the event with the business change. Publish committed rows with a stable event ID, type, schema version and correlation ID. Keep payloads small and free of secrets.
- Use durable queues and persistent messages for work that must survive restarts. Check routing failures and wait for publisher confirms before marking an outbox row published. A broker confirm does not prove consumer completion.
- Expect [redelivery](https://www.rabbitmq.com/docs/reliability). Deduplicate events and commit local effects before acknowledging. For external effects, reuse the provider's idempotency key where supported and reconcile uncertain outcomes.
- Bound prefetch and retries. Back off transient failures and isolate invalid or exhausted messages for inspection. Avoid immediate requeue loops. Keep message retries separate from payment status queries and notification retry rules.
- Run scheduled work in one designated place. Make abandoned work recoverable. On shutdown, stop taking new work, finish or safely release in-flight work, then close channels, connections and pools.

## React when frontend work is in scope

- Prefer small function components, local state and stable data keys. Derive display values during render. Follow the Rules of Hooks and use [Effects for external synchronization](https://react.dev/learn/you-might-not-need-an-effect). Clean up subscriptions and cancel or ignore stale requests.
- Initiate payments from explicit user actions. Prevent duplicate submissions and reuse the same idempotency key for retries of the same intent. Treat the API as authoritative for fees, balances, permissions and payment status.
- Distinguish pending or Unknown outcomes from failure. Provide loading, empty, error and recovery states. Use semantic controls, visible labels, keyboard access and accessible status announcements.

## Configuration and operations

- Follow `package.json`, `.nvmrc` and the npm lockfile. Keep runtime configuration centralized, validate required settings at startup and document safe placeholders in `.env.example`. Keep secrets out of source, images, browser bundles and logs.
- Use correlation IDs across HTTP, outbox and worker logs. Redact tokens, credentials and personal data. Keep business audit records separate from diagnostic logs.
- Preserve `GET /health` as API liveness. Check dependency readiness separately. Keep Docker Compose changes compatible with CI and preserve local database volumes.

## SonarQube quality checks

Apply these checks while writing code and reviewing the complete diff before pushing. Use the active rules and quality gate in [PayLink on SonarQube Cloud](https://sonarcloud.io/dashboard?id=Ossawy_PayLink_SW_ARCH_Project). Aim for zero new issues and review all new security hotspots. Check changes to tests, SQL, Dockerfiles and CI as well as application code.

- **Security.** Never embed credentials in source, connection URLs, fixtures, logs or workflows. Generate disposable credentials for tests and CI. Keep deployed secrets in the approved secret store. Validate inputs, enforce access checks and parameterize SQL.
- **Reliability.** Handle missing values and failures explicitly. Await asynchronous work, preserve useful error context and release resources even when an operation fails. Keep retries bounded and financial writes idempotent.
- **Maintainability.** Prefer clear names, early returns and short functions with one purpose. Simplify complex conditions and nested branches. Remove unused imports, dead code, debug output and commented-out implementations.
- **Duplication.** Reuse existing domain rules, ports and helpers. Extract genuinely repeated logic when it improves readability. Avoid abstractions introduced solely to reduce a metric.
- **Coverage.** Exercise changed behavior, including relevant failures and boundaries. Keep the coursework target above 70% domain line coverage in Jest. Check the project's separate SonarQube coverage and duplication conditions when reported.

Before pushing code, inspect the diff for secrets and new issues. Run ESLint on affected files and the smallest relevant tests. Use SonarQube for IDE in connected mode when available. Local checks alone cannot establish a passing quality gate.

After pushing, check GitHub Actions and SonarQube separately for the latest commit or PR. If analysis is unavailable, pending or tied to an earlier revision, say so. For a failure, report the rule, location and impact, fix the cause within scope, then verify the updated revision. Review hotspots in context. Never hide findings with blanket suppressions, exclusions, weaker thresholds or unverified false-positive labels.

## Verification and reporting

- Minimize token usage. Run the smallest relevant checks at the end of the task. Summarize results briefly and show only actionable failure details.
- Use focused Jest tests for domain rules, Supertest for changed HTTP contracts and isolated PostgreSQL tests for transaction or constraint changes. For messaging changes, prioritize duplicate delivery and recovery after failure.
- For documentation or file moves, check the affected links, paths and Git changes. Skip application tests when behavior is unchanged.
- When coursework requires TDD evidence, run only the relevant failing test first, then verify the affected tests at the end. Preserve the required commit history.
- Avoid repeated or full-suite runs unless required by the task, integration risk or a failure that needs broader investigation.
- When you find an inconsistency, notify the user promptly, explain the impact and continue fixing it within scope. Recheck the affected area and report any unresolved decisions.
