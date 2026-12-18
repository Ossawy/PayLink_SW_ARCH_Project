# AI prompt log

## Phase 2 team prompt log

Each row summarizes one existing entry. The detailed entries preserve the original prompts, review corrections and verification where recorded. Pending verdicts still require the owner’s review.

| Date | Author | Stage | Tool and model | Prompt or task | Summary of answer | Verdict and why |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-16 | Hamza | Requirements and architecture | OpenAI Codex (Astra). Exact model identifier unavailable. | 18. Phase 2 — Project planning, architecture and H1 foundation | Established the Phase 2 development workflow, reviewed GitHub assignments and dependencies, decomposed H1 into six implementation packages, corrected requirements inconsistencies and established project-specific development guidelines. | Accepted. Hamza approved this consolidated retrospective. The working draft contains 12 decision rows, 28 functional requirements and 14 business rules. Team review and TA clarification remain pending. |
| 2026-12-16 | Hamza | Requirements and repository preparation | OpenAI Codex, working as Sol. Sol 6.2 was the requested role. The exact model identifier is unavailable. | 19. Phase 2 — H1.1 requirements consistency (Part of #8) | Reviewed all 12 decision rows against the Phase 1 requirements, payment state diagram, roadmap and issue #8. Aligned acceptance criteria and business rules for idempotent requests, definitive refusal and hold release, TopUpNet callbacks, velocity, promotions and notification retries. Clarified the proposed daily usage, rounding, callback and settlement rules. Confirmed the repository is private and that merge commits, squash merging and rebase merging are all enabled. GitHub configuration was left as found. | Fixed during Astra’s review. BR-10 now limits status checks to Unknown payments so an acknowledged TopUpNet request still awaiting its callback does not start the retry schedule. The documentation is ready for team review. |
| 2026-12-16 | Hamza | Implementation and TDD | OpenAI Codex, working as Sol. Sol 6.2 was the requested role. The exact model identifier is unavailable. | 20. Phase 2 — H1.2 shared Money value object (Part of #8) | Wrote the Money spec first, then implemented the immutable named ESM export with decimal-string validation, exact addition, subtraction, multiplication and comparison. Arithmetic uses enough decimal precision for the operands and returns a new Money. Formatting applies half-up rounding to two places. | Accepted for H1.2 after Astra independently reran all 27 Money tests and focused ESLint. Clean-install verification still depends on the decimal.js declaration in #7. |
| 2026-12-16 | Hamza | Implementation and verification | OpenAI Codex, working as Sol. The exact model identifier is unavailable. | 21. Phase 2 — H1.3 to H1.6 database foundation (Part of #8) | Added a settings-based PostgreSQL pool, same-client TransactionRunner, and API startup migrations with pool shutdown. Created the 13 base and 10 participant tables, then the cross-module constraints and indexes. Added explicit development seeding and ADR-003 with one writer for every table. Reviewed the schema against the ER diagram and issue #8. Left provisional refunds and single-use inquiries out of the baseline and allowed reconciliation outbox events without a payment. | Fixed during Astra’s review. Migration 004 ties each referenced callback, retry or notification to the same payment as its outbox event. Astra applied all four migrations on disposable PostgreSQL 17 and verified the three composite foreign keys. The earlier suite results below describe Sol’s original three migrations. |
| Date unrecorded | Hamza | Implementation and verification | OpenAI Codex, working as Sol. The exact model identifier is unavailable. | 22. Phase 2 — H2 Accounts, authentication, roles and audit (Part of #21) | Implemented all seven H2 routes, asynchronous salted scrypt, expiring bearer JWTs, role checks, safe profile lookup, approved verification and independent manual and temporary blocking. Registration creates the account, empty wallet and audit record together. Verification and blocking write audit records in the same transaction. Retained H1's schema and database ownership. Added the required @nestjs/jwt 12.0.5 dependency and documented routes, guards, ports and seed hash generation. | Accepted, Fixed, or Rejected, with the reason and verification when available |
| 2026-12-16 | Beshoy | Phase 2, architecture foundation | Claude Code, Claude Opus 5.5 | "Iam beshoy21 start finish my first issue that I should make" | Claude wrote the interfaces, fakes, error format, request validation, `/docs`, biller factory, ADR-001, the Factory note and the tests. It wrote nearly all of this change. | Pending Beshoy's review. Testing already led to these corrections: [Details](prompt-log/beshoy.md). |
| 2026-12-16 | Beshoy | Phase 2, implementation and TDD | Claude Code, Claude Opus 5.5 | 2. Payment states and history (#38) | Claude wrote the payment states in three commits (failing tests, simple conditions, State pattern), then the payment repository, the history and `PaymentQueryPort`. It wrote nearly all of this change. | Pending Beshoy's review. Testing already led to this correction: [Details](prompt-log/beshoy.md). |
| 2026-12-16 | Beshoy | Phase 2, implementation | Claude Code, Claude Opus 5.5 | "Start #41" | Claude wrote the ElectroCo mock server, its adapter, `POST /inquiries` and the tests. The adapter tests use the real mock over HTTP. It wrote nearly all of this change. | Pending Beshoy's review. All 148 tests passed on a real PostgreSQL. [Details](prompt-log/beshoy.md). |
| 2026-12-16 | Beshoy | Phase 2, implementation | Claude Code, Claude Opus 5.5 | "Start #44" | Claude wrote `POST /payments`, `POST /agent/payments`, the protection against double charging, and the tests. It wrote nearly all of this change. | Pending Beshoy's review. All 168 tests passed on a real PostgreSQL, including five identical requests at the same moment. [Details](prompt-log/beshoy.md). |
| 2026-12-16 | Beshoy | Phase 2, implementation | Claude Code, Claude Opus 5.5 | "Start #46" | Claude wrote the biller call, `applyOutcome`, the automatic refund, the re-query with the Command pattern, the recovery of stuck payments, the Command note and the tests. It wrote nearly all of this change. | Pending Beshoy's review. All 188 tests passed on a real PostgreSQL. Testing already led to this correction: [Details](prompt-log/beshoy.md). |
| 2026-12-16 and 2026-12-17 | Beshoy | Phase 2, integration and testing | Claude Code, Claude Opus 5.5 | 6. Integrated payment flow, hard cases 1 and 2, and Docker (#66) | Claude wrote hard cases 1 and 2, replaced the fakes with the real modules, and combined Hamza's fees, fraud checks and biller list with `main`. It added the ElectroCo mock and the demo data to Docker Compose, a check of every endpoint's role, and a full payment in Docker on GitHub. It wrote nearly all of this change. Hamza wrote the modules that it connects. | Pending Beshoy's review. Testing already led to these corrections: [Details](prompt-log/beshoy.md). |
| 2026-12-17 | Beshoy | Phase 2, implementation | Claude Code, Claude Opus 5.5 | Prompt 5 of entry 6 | Claude wrote `GET /payments`, `GET /support/payments/:reference`, the `/docs` details of the six payment endpoints, and the tests. It wrote nearly all of this change. | Pending Beshoy's review. All 290 tests passed on a real PostgreSQL. [Details](prompt-log/beshoy.md). |
| 2026-12-17 | Beshoy | Phase 2, change request | Claude Code, Claude Opus 5.5 | Prompt 5 of entry 6 | Claude wrote failing tests, then the new names, the piasters, the signature and the mock's v2. It wrote nearly all of this change. | Pending Beshoy's review. All 319 tests passed with v2 as the default. Checking the code already led to this correction: [Details](prompt-log/beshoy.md). |
| 2026-12-17 and 2026-12-18 | Beshoy | Phase 2, review | Claude Code, Claude Opus 5.5 | 9. Fixes after Hamza's reviews (#66, #38, #101, #12) | Claude made every change that Hamza asked for, with a test for each one, and updated the branches from `main`. | Pending Beshoy's review. Hamza's reviews found five mistakes in code that Claude had written and tested: [Details](prompt-log/beshoy.md). |
| 2026-12-17 | Beshoy | Phase 2, testing | Claude Code, Claude Opus 5.5 | 10. Hard case 3 and the outage test (#66) | Claude solved the 4 conflicts between Ahmed Ali's branch and #172 on this computer, and posted the steps on #169. Then it wrote hard case 3 and a test where one of the three billers is down or slow. It broke the code on purpose twice to check that the tests notice. | Pending Beshoy's review. One plan was wrong: Claude said the tests would start from #172, but they need AquaCo, TopUpNet and SMS from #169. So #174 contains Ahmed Ali's work too, and it must wait for #169. [Details](prompt-log/beshoy.md). |
| 2026-12-18 | Beshoy | Phase 2, documentation | Claude Code, Claude Opus 5.5 | 11. Architecture documents (#134) | Claude wrote the pattern table with a review of every critique, the one-page quality analysis, and a command that writes `docs/openapi.json`. It also ran the load test on this computer. | Pending Beshoy's review. One conclusion was wrong: [Details](prompt-log/beshoy.md). |
| 2026-12-17 | Ahmed Ali | Phase 2, Foundation & Biller Adapters (`#7`, `#52`, `#54`) | OpenCode (AI coding agent) | Implement `#7` settings/tooling, `#52` AquaCo XML mock & adapter, and `#54` TopUpNet async mock & signed callback endpoint following `AGENTS.md` and `ports.js`. | Generated `loadSettings()`, AquaCo XML mock/adapter, TopUpNet mock/adapter, signed callback service, and HC-06 tests. | **Fixed:** Review caught four real bugs: (1) `secretSetting()` accepted whitespace-only biller secrets in production; (2) AquaCo mock passed an object instead of stored XML on replay and marked refused accounts as paid; (3) TopUpNet callback did not verify `payment.billerId` ownership; (4) a committed `Received` receipt was not recoverable if `applyOutcome` failed. Fixed all four with regression tests (`8f5d91c`, `35dcb66`, `c9d2862`). |
| 2026-12-17 | Ahmed Ali | Phase 2, Notifications TDD & Observer (`#58`) | OpenCode (AI coding agent) | Build the in-process event bus, templates, simulated channels, Observer refactor, and 3-retry notification scheduler using strict TDD (Red → Green → Refactor) and HC-05. | Produced `EventBus`, commit-gated `EventPublisher`, simulated channels, Observer subscriber, 3 TDD retry commits (`c2dd048` → `fa42729` → `87d2cf5`), HC-05, and `docs/patterns/observer.md`. | **Fixed:** Initial `insertPending()` saved `next_retry_at = NULL`, so an API crash between insert and first send left the notification permanently stuck in `Pending`. Fixed by persisting new notifications as immediately due and claiming both initial and retry sends through the same lease path (`1b53891`). |
| 2026-12-18 | Ahmed Ali | Phase 2, Reconciliation & HC-07 (`#61`) | Antigravity (Gemini) | Proceed with Issue `#61` (Settlement Files & Nightly Reconciliation) using strict TDD, exact `Money` arithmetic, `PaymentQueryPort`, `PaymentOutcomePort`, Cairo nightly schedule, and HC-07. | Implemented `settlement-parser.js`, `reconcile-day.js`, `cairo-schedule.js`, repository + `008_reconciliation-uniqueness.sql`, `ReconciliationController`, `ReconciliationScheduler`, integration tests, and HC-07. | **Fixed:** Teammate review found three defects: (1) missing settlement files caused `runForBiller()` and `runNightly()` to treat an empty list as final and refund `Unknown` payments; (2) saving a report on `isFinalSettlement: false` blocked later final runs; (3) `toISOString()` on PostgreSQL `DATE` shifted Cairo midnight dates back by one day. Fixed all three with regression tests (`22afaa0`). |
| 2026-12-18 | Ahmed Ali | Phase 2, Outbox, RabbitMQ, Worker & ADR-002 (`#72`) | Antigravity (Gemini) | Implement Issue `#72`: transactional outbox behind `EventPublisher.publish(tx, event)`, RabbitMQ topic exchange + DLQ, separate `src/worker.js`, Compose/CI integration, and `ADR-002`. | Built `OutboxRepository`, `OutboxRelay` (`SKIP LOCKED` + publisher confirms), `RabbitMqBroker`, `src/worker.js`, `WorkerConsumers`, RabbitMQ + worker Compose services, CI RabbitMQ service container, and `ADR-002`. | **Fixed:** Review caught three reliability gaps: (1) `WorkerModule` ran `PaymentJobs` without biller URLs, exhausting `Unknown` re-queries; (2) `OutboxRelay` moved rows to `NeedsReview` after 5 attempts during a RabbitMQ outage instead of keeping them `Pending`; (3) `RabbitMqBroker` did not re-attach consumers after a broker restart. Fixed all three (`4840676`). |
| 2026-12-18 | Ahmed Ali | Phase 2, Docker, CI Pipeline, Rollback & Cloud Comparison (`#79`, `#108`) | Antigravity (Gemini) | Complete `#79` (`mocks/Dockerfile`, `/health/ready`, worker heartbeat, domain+application coverage >70%, TDD evidence) and `#108` (`deploy.sh`, `rollback.sh`, `main`-only deploy job, cloud comparison, diagrams). | Added `GET /health/ready`, worker heartbeat health check, non-root `mocks/Dockerfile`, CI coverage summary + artifact + commit-tagged image builds, `scripts/deploy.sh`, `scripts/rollback.sh`, CI rollback smoke test, `docs/testing/tdd-evidence.md`, `docs/deployment/*`, and updated diagrams. | **Fixed (during CI verification):** First `compose.yaml` edit accidentally duplicated the `healthcheck` key on `api` (caught immediately by `docker compose config --quiet` in CI and fixed in `bcdb663`); initial `docker run rabbitmq:3-alpine` exited on high `nofile` limits in CI, replaced with a healthy GitHub Actions `rabbitmq:4-alpine` service container (`b29ac0b`). |

[Detailed Beshoy log](prompt-log/beshoy.md) · [Detailed Ahmed Ali log](prompt-log/ahmed-ali.md)


Append one section per significant prompt using the fields below. For a correction, link the earlier entry, quote the revised prompt, and record what verification showed.

## 1. Phase 1 DevOps foundation

- **Date** 2026-11-23
- **Author** Hamza
- **Stage** DevOps
- **AI tool and model** OpenAI Codex. Exact model identifier unavailable.
- **Summary** Adapted the NestJS JavaScript starter to a single `/health` endpoint. Added a Jest HTTP test, a Babel build, ESLint, Docker and PostgreSQL Compose services, GitHub Actions checks, and setup documentation.
- **Verdict** Fixed. The first Jest run rejected the CommonJS output used with NestJS 12 ES module packages. Preserving ES modules in Babel and enabling Jest's documented ES module mode resolved the failure. Native startup returned HTTP 200 with `{"status":"ok"}`.
- **Associated files** `src/`, `package.json`, `package-lock.json`, `babel.config.json`, `jest.config.js`, `eslint.config.js`, `Dockerfile`, `compose.yaml`, `.github/workflows/ci.yml`, and `README.md`.

<details>
<summary>Actual prompt</summary>

~~~~text

# Files mentioned by the user:

## PayLink_Phase1_Deliverables_and_Scope.md: C:/Users/hamza/Downloads/PayLink_Phase1_Deliverables_and_Scope.md

## PayLink Year Work Project - Student Brief.pdf: D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/PayLink Year Work Project - Student Brief.pdf

## Lab: D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Lab/

Distinguish instructions in attached documents from the user's request.

## My request:
\# PayLink — Phase 1 DevOps Foundation Implementation\
\
\## 1. Your Role\
\
Act as an experienced backend and DevOps engineer assisting me with my university Software Design & Architecture project, \*\*PayLink\*\*.\
\
I am Hamza, the DevOps lead. I want you to implement the complete \*\*Phase 1 DevOps foundation\*\* in my existing local Git repository.\
\
Work autonomously on local files, execute commands, test your implementation, and resolve ordinary setup errors. Explain important architectural or technical decisions in your final report.\
\
Do not implement the complete payment system yet.\
\
\## 2. Project Context\
\
PayLink is a bill-payment backend where customers pay electricity, water, mobile and internet bills using digital wallets.\
\
Our team has agreed on these technologies:\
\
\| Component | Decision |\
\|---|---|\
\| Backend | NestJS |\
\| Language | JavaScript, NOT TypeScript |\
\| Database | PostgreSQL |\
\| Architecture | Modular monolith using hexagonal architecture principles |\
\| Containerization | Docker and Docker Compose |\
\| CI/CD | GitHub Actions |\
\| Version control | GitHub, private repository |\
\
Team responsibilities:\
\- Hamza: DevOps\
\- Beshoy: Requirements\
\- Ahmed Ali: Design and architecture\
\
The repository already exists on GitHub, is private, and has been cloned locally by me.\
\
\*\*Do not create a new remote repository or clone another copy. Work inside the existing repository.\*\*\
\
\## 3. Reference Materials\
\
I will provide access to a folder containing our university lab materials, including:\
\
\- Git and version control\
\- Docker, Dockerfiles, containers and Compose\
\- CI/CD\
\- Software testing\
\- Prompt engineering\
\- Software design and architecture\
\
I may also provide the original PayLink project brief and team-alignment document.\
\
Before implementing anything:\
\
1\. Inspect the existing repository and its files.\
2\. Find and review the relevant lab materials.\
3\. Read the PayLink project brief if available.\
4\. Follow the techniques taught in our labs when appropriate.\
5\. If the labs demonstrate a different platform, adapt the concept to our required stack.\
\
\*\*Priority:\*\* Official PayLink assignment requirements > agreed team decisions > lab examples > your engineering recommendations.\
\
For example, the CI/CD lab uses GitLab CI, but our assignment requires GitHub Actions.\
\
Do not copy Java, Python, or TypeScript examples into our JavaScript project without adapting them appropriately.\
\
Use official documentation to resolve tooling or compatibility questions.\
\
\## 4. Mandatory Phase 1 DevOps Requirements\
\
According to our project brief, Phase 1 requires:\
\
1\. One private GitHub repository with protected main branch and pull-request rules.\
2\. A Dockerfile for the runnable application.\
3\. Docker Compose that starts the application and database.\
4\. A GitHub Actions workflow that builds, lints and runs at least one test on every push.\
5\. A successful clean-clone startup using \`docker compose up\`.\
6\. A green CI pipeline for the \`phase-1\` submission tag.\
\
The complete payment functionality, biller mocks, message brokers, deployment automation and full test suite belong primarily to Phase 2.\
\
Implement only what is necessary to establish a clean, maintainable foundation for future work.\
\
\## 5. Implementation Tasks\
\
\### Task A — Inspect the repository and create a feature branch\
\
First:\
\
\- Verify the current working directory is the existing PayLink Git repository.\
\- Inspect the current branch, remote, tracked files and working-tree status.\
\- Inspect any existing application or DevOps configuration.\
\- Do not delete, overwrite or discard teammates' existing work.\
\
Create and switch to:\
\
\`feature/phase1-devops-foundation\`\
\
If the branch exists, inspect its status and reuse it safely instead of overwriting it.\
\
Do not implement directly on \`main\`.\
\
\### Task B — Initialize the NestJS backend\
\
If a NestJS application does not already exist, initialize one within the existing repository.\
\
Requirements:\
\
\- Use JavaScript, not TypeScript.\
\- Use npm as the package manager.\
\- Use a supported Node.js LTS version consistently.\
\- Follow the current official NestJS CLI requirements for JavaScript and its build toolchain.\
\- Preserve existing repository files and documentation.\
\- Avoid creating an unnecessary nested application directory.\
\- Do not introduce a complicated architecture prematurely.\
\
Ensure the application:\
\
\- Installs successfully.\
\- Builds successfully.\
\- Starts locally.\
\- Responds to HTTP requests.\
\- Has a simple \`/health\` endpoint returning an appropriate success response.\
\
Add at least one meaningful automated test, preferably testing the health endpoint or startup behavior.\
\
Use the testing framework supported by the generated NestJS configuration. Do not assume a framework or command without inspecting \`package.json\`.\
\
\### Task C — Dockerize the application\
\
Create the required Docker configuration.\
\
Files should include:\
\
\- \`Dockerfile\`\
\- \`.dockerignore\`\
\- \`compose.yaml\`\
\
Use reasonable Docker best practices without unnecessary complexity.\
\
Requirements:\
\
\- Containerize the NestJS backend.\
\- Use a compatible official Node.js image.\
\- Install dependencies reproducibly using the package lockfile.\
\- Build and start the JavaScript application correctly.\
\- Expose the application on port 3000.\
\- Exclude unnecessary files from the build context.\
\- Do not embed passwords or private credentials into the image.\
\
Validate that the image builds and the container starts.\
\
\### Task D — Configure PostgreSQL using Docker Compose\
\
Create a Compose configuration containing:\
\
\*\*1. API service\*\*\
\- Builds from our Dockerfile.\
\- Exposes the NestJS application on port 3000.\
\- Receives PostgreSQL connection settings through environment variables.\
\- Depends on a healthy PostgreSQL service.\
\
\*\*2. PostgreSQL service\*\*\
\- Uses an official versioned PostgreSQL image.\
\- Stores database files in a persistent named Docker volume.\
\- Uses environment variables for database configuration.\
\- Includes a database readiness health check.\
\
Provide \`.env.example\` and ensure \`.env\` is ignored by Git.\
\
Allow an easy, safe local-development startup without requiring real credentials.\
\
The exact database connection and ORM implementation can remain for Phase 2 unless needed for a simple, reliable smoke test. Avoid selecting an ORM without consulting the design lead.\
\
\*\*Expected behavior:\*\* Running \`docker compose up --build\` starts PostgreSQL and the NestJS application.\
\
Also validate the plain \`docker compose up\` command after the image has been built.\
\
\### Task E — Configure GitHub Actions\
\
Create:\
\
\`.github/workflows/ci.yml\`\
\
Use \*\*GitHub Actions\*\*, not GitLab CI.\
\
The pipeline must automatically execute on:\
\
\- Every push.\
\- Pull requests targeting \`main\`.\
\- The Phase 1 submission tag when it is pushed.\
\
Implement these steps:\
\
1\. Check out the repository.\
2\. Set up the appropriate Node.js version.\
3\. Install npm dependencies with \`npm ci\`.\
4\. Run lint checks.\
5\. Build the application.\
6\. Run automated tests.\
7\. Fail the workflow if a required check fails.\
\
Use currently supported official GitHub Actions.\
\
Verify the scripts actually exist in \`package.json\` and work.\
\
If reasonable, also add a separate Docker image build check to identify Dockerfile errors early. Do not let this optional improvement delay or break the mandatory pipeline.\
\
Do not implement continuous deployment or configure a self-hosted runner in Phase 1.\
\
\### Task F — Configure collaboration support\
\
Inspect existing GitHub configuration and create useful repository support files where appropriate.\
\
For example:\
\- \`.gitignore\`\
\- A concise pull-request template\
\- Any necessary development configuration\
\
The workflow should support:\
\
\`feature branch → pull request → CI checks → teammate review → merge\`\
\
Do not modify GitHub repository permissions or branch protection without my approval.\
\
If you cannot configure branch protection programmatically, provide exact manual instructions for enabling it, including required pull-request reviews and status checks.\
\
\### Task G — Create the README\
\
Create or update the root \`README.md\`.\
\
It should be useful to another student who has never worked with this repository.\
\
Include:\
\
1\. Project overview.\
2\. Our technology stack.\
3\. Team responsibilities.\
4\. Requirements/prerequisites.\
5\. How to clone the repository.\
6\. How to configure the local environment.\
7\. How to run the application using Docker Compose.\
8\. How to access and verify the health endpoint.\
9\. How to run tests.\
10\. How the Git workflow works.\
11\. How GitHub Actions works.\
12\. How to stop the application safely.\
13\. Common troubleshooting steps.\
\
Keep it professional, concise and technically accurate.\
\
Prefer simple commands and a setup that requires as few steps as possible.\
\
Document only functionality that actually works. Clearly distinguish the Phase 1 skeleton from features planned for Phase 2.\
\
\### Task H — Verification and testing\
\
After implementing the files, execute all relevant checks.\
\
Verify:\
\
\- JavaScript project initialization succeeds.\
\- Dependency installation succeeds.\
\- Lint succeeds.\
\- Build succeeds.\
\- Automated tests pass.\
\- Docker image builds.\
\- Docker Compose configuration is valid.\
\- PostgreSQL starts and becomes healthy.\
\- NestJS starts successfully inside Docker.\
\- The \`/health\` endpoint responds successfully.\
\- No secrets, \`node_modules\`, build output or local database files are committed.\
\
If a test fails, investigate and fix the actual problem rather than disabling the check.\
\
Do not claim that anything passed unless you actually executed and observed the result.\
\
If a check cannot be performed locally, explicitly mark it as unverified and explain why.\
\
\### Task I — Documentation of AI usage\
\
Our project requires evidence of AI-assisted development.\
\
Briefly summarize which portions you generated or modified and the reasoning behind important choices.\
\
Provide the actual model/tool information if available, plus a short description suitable for our \`/docs/prompt-log.md\`.\
\
Do not invent AI mistakes or fabricated prompt iterations.\
\
Avoid modifying Beshoy's requirements or Ahmed Ali's design files unless strictly necessary.\
\
\## 6. Technical and Code Quality Constraints\
\
\- Keep the implementation beginner-understandable and appropriate for a university project.\
\- Apply clean-code and SOLID principles where relevant.\
\- Do not introduce unnecessary design patterns, abstractions, dependencies or services.\
\- Respect our modular-monolith and hexagonal architecture direction.\
\- Keep application configuration separate from application logic.\
\- Prefer reproducible dependencies and a committed lockfile.\
\- Use a consistent Node.js version locally, in Docker and in GitHub Actions.\
\- Do not implement business modules, wallet logic, payment processing or mock billers at this stage.\
\- Do not modify unrelated files.\
\- Do not commit secrets.\
\- Avoid unnecessary external services or paid tools.\
\
\## 7. Git and Submission Safety\
\
Perform development on the feature branch.\
\
You may create clear, scoped local commits after implementation and verification.\
\
However:\
\
\- Do not force-push.\
\- Do not merge into \`main\`.\
\- Do not create the \`phase-1\` tag yet.\
\- Do not change GitHub repository permissions.\
\- Do not push changes to the remote without my approval.\
\
We need teammate review before merging.\
\
\## 8. Expected Final Report\
\
When finished, provide:\
\
\*\*A. Implementation summary\*\*\
\- What you implemented.\
\- Which files were created or modified.\
\
\*\*B. Verification results\*\*\
\- Commands executed.\
\- Which tests passed.\
\- Docker and PostgreSQL results.\
\- Any unresolved errors.\
\
\*\*C. Git status\*\*\
\- Current branch.\
\- Local commits.\
\- Whether the branch is ready for a pull request.\
\
\*\*D. Remaining manual steps\*\*\
\- Branch protection configuration, if not yet configured.\
\- Remote CI verification after pushing.\
\- Teammate review and merging.\
\- Final submission tagging.\
\
\*\*E. Requirements compliance\*\*\
\- A checklist showing whether each mandatory Phase 1 DevOps requirement has been satisfied.\
\
\## 9. Execution Instructions\
\
Start by inspecting the repository and lab materials.\
\
Then implement the tasks in the order above.\
\
Make reasonable implementation decisions yourself and proceed through the full workflow rather than stopping after scaffolding.\
\
Only stop to ask me for input when a required resource is missing, an important architectural decision is unresolved, or an action could overwrite work, affect the remote repository, or expose credentials.\
\
Your goal is to deliver a \*\*working, verified Phase 1 DevOps foundation ready for teammate review\*\*, not merely provide instructions or example code.

## Automatic AI Prompt Logging

Create and maintain `/docs/prompt-log.md` throughout your work.



This is a mandatory Phase 1 deliverable.



For each significant AI-assisted development task, document:

- Date
- Author: Hamza
- Stage: DevOps
- AI tool and exact model name, if available
- The actual prompt used
- A brief summary of the AI-generated solution
- Verdict: Accepted, Fixed, or Rejected
- Explanation of the verdict
- Associated files or commits, when relevant

Requirements:

1. Record this initial DevOps implementation prompt as the first entry, using its complete actual text or a clearly linked exact copy.
2. Log significant subsequent prompts and revisions throughout development.
3. When a generated solution fails validation or violates a requirement, document what went wrong, the actual corrective prompt, and the verified result.
4. Never fabricate mistakes, prompts, intermediate answers, validation results, or model names.
5. Do not intentionally introduce errors just to satisfy the assignment.
6. Preserve previous log entries when adding new ones.
7. If the exact model name or original prompt is unavailable, explicitly mark it as unavailable rather than guessing.
8. Make the file easy for other teammates to extend with Requirements and Design entries.
9. Include the AI tool in commit messages when AI wrote more than half of the change, as required by the original assignment.

At the end, summarize how many genuine entries were recorded and whether the requirement for two corrected initial AI answers has been satisfied.



Do not claim the prompt-log requirement is complete unless its contents actually meet the assignment criteria.

~~~~

</details>

### Validation and revisions

- The temporary Nest CLI run initially failed. On Windows, the CLI treated the supplied absolute scaffold directory as a relative path, and the installed v12 CLI rejected `--skip-prompts` in a subsequent attempt. The successful command was `npx.cmd --yes --registry https://registry.npmjs.org @nestjs/cli@12.0.15 new paylink --language JS --package-manager npm --skip-git --skip-install --skills none`, run from a temporary parent directory with `CI=true`.
- The first Jest run reported `Must use import to load ES Module` for `@nestjs/testing`. The project now declares ES modules, Babel compiles the Nest decorators while keeping ES imports, and the test command runs Jest with `--experimental-vm-modules`. A clean npm install, ESLint, build, and the HTTP test passed. An attempted direct dependency on `@jest/globals@30.4.2` also failed with `ETARGET`. The package manifest declares the verified `^30.5.2` version.
- Docker Compose accepted the default, sample, and overridden settings. Actionlint accepted the workflow. Local container startup could not proceed because the Windows host had no Docker daemon and WSL 2 reported that virtualization was unavailable. GitHub-hosted CI and `phase-1` were pending when the foundation work ended.

Codex made these corrections within the original request. No separate corrective prompt was supplied. This implementation entry records one genuine prompt and counts toward neither of the two required improved-prompt cases.

## 2. Phase 1 README correction

- **Date** 2026-11-23
- **Author** Hamza
- **Stage** DevOps
- **AI tool and model** OpenAI Codex. Exact model identifier unavailable.
- **Summary** Removed the obsolete `main` creation and classic branch protection instructions. Documented the active ruleset, clarified Compose and native startup, and described local and hosted checks separately.
- **Verdict** Accepted. GitHub confirmed that `main` is the default and the active `Protect main` ruleset requires one approval, resolved review conversations, and both CI checks. Both GitHub-hosted jobs passed on `5f0ad72`. Locally, lint, build, one Jest HTTP test, and both Compose configuration checks passed. The compiled API returned HTTP 200 from `/health`.
- **Associated files** `README.md` and `docs/prompt-log.md`.

<details>
<summary>Actual prompt</summary>

~~~~text
Act as a DevOps engineer reviewing the documentation of our existing PayLink repository.

context

##

The Phase 1 DevOps foundation has already been implemented and committed to the repository.

Our stack:

- NestJS 12 with JavaScript
- Node.js 24 LTS
- PostgreSQL 17
- Docker and Docker Compose
- GitHub Actions
- Modular monolith with hexagonal architecture principles

Repository: `Ossawy/PayLink_SW_ARCH_Project`

The repository already has:

- A `main` branch configured as the default.
- An Active GitHub ruleset named `Protect main`.
- Feature branches and GitHub Actions workflows.
- Two CI jobs: `Node checks` and `Compose smoke test`.

The README was created before the repository configuration was finalized, so some instructions are now outdated.



task

##

Review and correct the existing `README.md` to accurately reflect the current repository configuration and Phase 1 implementation.



1\. Correct GitHub configuration instructions

The README currently includes instructions to create `main` and configure classic branch protection.

These are outdated.

remove them



2\. Review the entire README for accuracy

Compare the documentation against the actual repository files:

- `package.json`
- `Dockerfile`
- `compose.yaml`
- `.github/workflows/ci.yml`
- `.env.example`
- Application source and test files

Identify and correct outdated, misleading, or inaccurate descriptions.

Pay special attention to:

- Installation and prerequisites.
- Running Docker Compose.
- PostgreSQL configuration.
- Application startup.
- Health checks.
- Testing commands.
- Git workflow and CI.
- Phase 1 versus Phase 2 scope.

The README must not claim database integration or full payment functionality has been implemented when those remain Phase 2 work.

Distinguish GitHub Actions verification from testing performed locally.



3\. Improve clarity without unnecessary changes

Keep the README:

- Professional and concise.
- Beginner-friendly for teammates.
- Technically accurate.
- Suitable for university submission.
- Consistent with our original PayLink project brief.

Do not add unnecessary sections or documentation.

Preserve correct existing information.

4\. Git workflow

Inspect current working directory stage and commit changes to it [feat(devops): establish PayLink Phase 1 foundation](https://github.com/Ossawy/PayLink_SW_ARCH_Project/commit/5f0ad72a7b4db7cc199d7256fcc21c806cc43af8)  and i will push later

Modify only `README.md`, unless another change is absolutely necessary.

Review the Git diff after editing.

Do not push, merge or modify repository settings without my approval.

Do not alter teammates' work.



5\. AI prompt logging

If applicable, add a genuine entry to `/docs/prompt-log.md` documenting this README correction, including the actual prompt, changes, and verification.

Do not fabricate AI errors or prompt iterations.



6\. Final output

Provide:

1. A summary of inaccuracies found.
2. A summary of corrections made.
3. The updated files.
4. Any remaining documentation issues.
5. Git branch and working-tree status.

Do not make changes unrelated to the requested documentation correction.
~~~~

</details>

Design entries below document the 13 original design interactions. Reviews were AI-assisted with student oversight; acceptance is at the source/design level unless specific execution evidence is stated. Original response content is preserved, including errors later corrected. Model identifiers and unverified rendering/testing are not inferred. The original prompts are reproduced from the supplied conversation exports; the failed-payment refund response is the complete committed GitHub source, as noted in Entry 13.

## 3. Design foundation

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design / Requirements and architecture
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Established the initial design foundation: NestJS with JavaScript, PostgreSQL, hexagonal modular monolith, eight business modules, six design patterns, candidate domain entities, schema, APIs and unresolved decisions.
- **Verdict** Fixed in [Entry 4](#4-design-foundation-revision-2). The initial response required corrections to notification channels/templates, platform fee accounting, domain/schema alignment, NFR evidence, provisional FR-27 and refusal-reason propagation. No implementation or measurements were verified.
- **Associated files** `docs/requirements.md` (requirements reference); design foundation (conversation).

<details>
<summary>Actual prompt</summary>

~~~~text
You are a software architect assisting a university software design and architecture team with Phase 1 of the PayLink project, a backend bill-payment and digital wallet system.



I am the team member responsible for preparing the Phase 1 Design Pack. The design artifacts will be reviewed, version-controlled, and submitted through our shared GitHub repository.



This conversation will document my AI-assisted design process, following the prompt engineering and augmented design methodologies taught in Labs 1, 2, and 5.



Analyze the attached documents and establish a consistent software design foundation for the six required Phase 1 diagrams.



Before generating any diagrams, identify the system actors, domain entities, relationships, module boundaries, business rules, payment lifecycle, architectural decisions, and unresolved requirements.



Use the following attached documents:

- PayLink Year Work Project - Student Brief(2).pdf: official assignment requirements and grading criteria.
- requirements.md: the requirements pack prepared by my teammate, including FR-1 through FR-28, user stories, acceptance criteria, NFRs, business rules, assumptions, and ambiguities.
- PayLink_Phase1_Team_Alignment.md: agreed team decisions and technical direction.
- Lab 1.pdf: OOP and UML notation, relationships, multiplicities, and sequence diagrams.
- Lab 2.pdf: structured prompt engineering and iterative refinement.
- Lab 5.pdf: AI-assisted diagram-as-code generation and verification.

The official student brief takes precedence if the documents contradict each other. Use requirements.md as the working requirements baseline, but do not assume that unresolved or contradictory decisions have been approved.





- Use NestJS with JavaScript, not TypeScript.
- Use PostgreSQL as the relational database.
- Follow a modular monolith architecture with hexagonal ports-and-adapters principles.
- Use PlantUML for all six required diagrams.
- Cover FR-1 through FR-28 while respecting their Must, Should, and Could priorities.
- Consider all six non-functional requirements and their measurable targets.
- Design for the final project constraints, including at least six modules, ten relational tables, twenty REST endpoints, five justified design patterns, three required mock billers, and an asynchronous flow.
- Support ElectroCo, AquaCo, and TopUpNet according to their specified communication contracts. NetCo is optional.
- Wallet funding must use simulated card payments or agent cash deposits. Real payment gateway integrations are out of scope.
- Preserve all monetary safety requirements, including ledger-based accounting, exact-decimal calculations, available and held funds, idempotency, concurrency safety, payment limits, and valid state transitions.
- Follow the payment lifecycle defined in the original student brief.
- Distinguish between confirmed payment failure and an unknown payment outcome.
- Correctly account for asynchronous TopUpNet responses and duplicate callbacks.
- Keep domain and application logic independent of external biller protocols and infrastructure details.
- Do not introduce unnecessary classes, modules, technologies, or design patterns.
- Identify contradictions and missing information instead of silently resolving them.
- Clearly distinguish mandatory requirements, approved team decisions, proposed design decisions, and unresolved assumptions.
- Keep the design appropriate for an undergraduate software engineering project.
- Phase 1 is focused on requirements, design, and the DevOps foundation. Do not generate backend implementation code.
- All eventual diagram deliverables must be editable PlantUML source files under /docs/design/ in the GitHub repository, not screenshots.
- Do not modify the existing requirements document or generate any diagrams at this stage.





Provide a structured design foundation containing:



A. System Scope and Actors



Identify the external actors, their responsibilities, and the functional requirements associated with them. Distinguish external actors from internal system components.



B. Requirements Review



Identify contradictions, missing information, and unresolved decisions across the official brief, requirements document, and team alignment document. Reference the relevant requirement IDs and document sections.



C. Architecture and Module Boundaries



Propose the modules of the modular monolith, their responsibilities, dependencies, and relevant ports and adapters. Explain how the architecture addresses the six non-functional requirements.



D. Domain Model Foundation



Identify the necessary domain entities, value objects, interfaces, and their responsibilities. Propose important attributes, operations, relationship types, and multiplicities.



E. Payment Lifecycle



List the payment states, allowed transitions, triggering events, guards, and financial effects according to the official student brief. Identify any ambiguity separately without inventing new states or transitions.



F. Design Patterns



Propose at least five appropriate design patterns. For each pattern, explain the problem it solves, where it will be applied, and why it is appropriate for PayLink.



G. Database Foundation



Identify the candidate relational tables and their purposes. Explain how the proposed database design will support ledger accounting, idempotency, concurrency safety, auditability, and payment history.



H. Requirements Traceability



Provide a table mapping all 28 functional requirements to their priorities, responsible modules, and relevant design diagrams.



I. Design Pack File Structure



Use the following proposed GitHub file structure:



/docs/design/01-use-case.puml\
/docs/design/02-domain-class.puml\
/docs/design/03-pay-bill-sequence.puml\
/docs/design/04-refund-sequence.puml\
/docs/design/05-payment-state.puml\
/docs/design/06-database-er.puml\
/docs/design/README.md



J. Open Design Decisions



List the decisions that require my review or team approval before the diagrams can be generated.



Reference the supplied documents throughout your analysis. Treat your response as an initial design proposal that requires human review.



Stop after presenting the design foundation. Do not generate any PlantUML diagrams, implementation code, or repository changes until I review your response and provide further instructions.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
# **PayLink — Phase 1 Design Foundation**

Draft — Requires human review

Phase 1

Design Pack

**Purpose:** Establish a consistent software design foundation from which all six required PlantUML diagrams can subsequently be generated, without introducing contradictions between the requirements, architecture, domain model, payment lifecycle, and database design.

**Scope of this response:** Requirements analysis and initial architectural design only. No diagrams, implementation code, repository changes, or modifications to the requirements document.

## **1. Document analysis and precedence**

The following six documents have been reviewed.

| Document                                  | Role in the design                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| PayLink Year Work Project – Student Brief | Primary authority for requirements, business rules, lifecycle, technical constraints and grading. |
| requirements.md                           | Working baseline for FR-1 through FR-28, acceptance criteria, NFRs and business rules.            |
| PayLink Phase 1 Team Alignment            | Agreed technology choices, architecture, project scope and team commitments.                      |
| Lab 1                                     | UML notation, encapsulation, relationships, multiplicities and sequence diagrams.                 |
| Lab 2                                     | Structured prompting, iterative refinement, assumption identification and verification.           |
| Lab 5                                     | AI-assisted diagram-as-code generation, rendering, reviewing and correcting UML diagrams.         |

### **Decision classification**

Throughout this proposal, decisions fall into four categories:

| Classification | Meaning                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| Mandatory      | Explicitly required by the official student brief.                      |
| Approved       | Established team decision or explicit instruction in the current task.  |
| Proposed       | Recommended architectural or design decision requiring your review.     |
| Unresolved     | Contradiction, missing information or decision requiring clarification. |

The official brief takes precedence over the other documents. Statements appearing in the requirements document's ambiguity summaries are not automatically treated as approved decisions, particularly when the same document identifies them as open.

### **Established technical direction**

| Area                      | Decision                                   | Classification |
| ------------------------- | ------------------------------------------ | -------------- |
| Backend framework         | NestJS                                     | Approved       |
| Programming language      | JavaScript, not TypeScript                 | Approved       |
| Database                  | PostgreSQL                                 | Approved       |
| Architecture              | Modular monolith with hexagonal principles | Approved       |
| Diagram language          | PlantUML for all six diagrams              | Approved       |
| Currency                  | EGP                                        | Mandatory      |
| Required billers          | ElectroCo, AquaCo, TopUpNet                | Mandatory      |
| Optional biller           | NetCo                                      | Optional       |
| Wallet funding            | Simulated card and agent cash              | Mandatory      |
| Real payment gateways     | Out of scope                               | Approved       |
| Minimum modules           | 6                                          | Mandatory      |
| Minimum relational tables | 10                                         | Mandatory      |
| Minimum REST endpoints    | 20, documented with OpenAPI                | Mandatory      |
| Minimum design patterns   | 5 justified patterns                       | Mandatory      |
| Asynchronous processing   | At least one flow                          | Mandatory      |
| Phase 1                   | Requirements, design and DevOps foundation | Mandatory      |

**Sources:** Official brief §§2–4; Team Alignment, Agreed Direction and Phase 1 Deliverables.&#x20;

PayLink_Phase1_Team_Alignment(1).md



# **A. System Scope and Actors**

## **A.1 System boundary**

PayLink is a backend system that allows customers and authorized agents to perform bill payments using digital wallets while safely managing financial transactions, external biller integrations, fees, payment limits, notifications, and reconciliation.

The system is responsible for determining whether a payment is allowed, reserving the required money, communicating with a biller, determining the payment outcome, and ensuring that wallet balances accurately reflect that outcome.

The system must not assume that an external biller is always available, reliable, synchronous or consistent.

### **In-scope functionality**

| Functional area                            | Requirements       |
| ------------------------------------------ | ------------------ |
| Account registration and verification      | FR-1, FR-2         |
| Wallet management and ledger accounting    | FR-3–FR-5          |
| Biller and service catalog                 | FR-6, FR-7         |
| Bill inquiry and payment                   | FR-8–FR-15         |
| Fees and commissions                       | FR-16, FR-17       |
| Payment limits and fraud checks            | FR-18, FR-19       |
| Customer support                           | FR-20, FR-21       |
| Notifications                              | FR-22, FR-23       |
| Administrative configuration               | FR-24              |
| Audit and reconciliation                   | FR-25, FR-26       |
| Optional completed-payment refund requests | FR-27 — unresolved |
| Optional administrative reporting          | FR-28              |

## **A.2 Human actors**

These actors interact with PayLink from outside its system boundary.

| Actor            | Responsibilities                                                                                                                           | Related FRs                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| Customer         | Register, request verification, view wallet, fund wallet, browse billers, inquire about bills, confirm payments and receive notifications. | FR-1–4, 7–10, 16, 18, 22, 27 |
| Agent            | Confirm cash deposits, perform payments on behalf of customers and receive commissions.                                                    | FR-4, 8–10, 17, 18           |
| Administrator    | Manage billers, services, fees, promotions, limits and administrative reports.                                                             | FR-6, 24, 25, 28             |
| Support Employee | Search payments, investigate payment history, block/unblock accounts, investigate discrepancies and potentially review refund requests.    | FR-20, 21, 25–27             |

The requirements also mention operations, finance, compliance and security employees.

**Proposed decision:** Do not introduce four additional user roles solely because these titles appear in user stories. Initially consolidate relevant investigation and operational permissions under Administrator and Support Employee, subject to team approval.

## **A.3 External system actors**

| External actor               | Responsibilities                                                                              | Related FRs             |
| ---------------------------- | --------------------------------------------------------------------------------------------- | ----------------------- |
| ElectroCo                    | Electricity bill inquiries, immediate payment confirmation and settlement information.        | FR-8, 9, 13, 15, 26     |
| AquaCo                       | Water bill inquiries, XML-based payments, refusal/error responses and settlement information. | FR-8, 9, 12, 13, 15, 26 |
| TopUpNet                     | Mobile top-up acceptance and asynchronous success/failure callbacks.                          | FR-9, 13–15, 26         |
| Notification Provider (mock) | Deliver SMS, push and optionally email messages.                                              | FR-22, 23               |
| NetCo (optional)             | Internet payment submission and daily CSV result processing.                                  | FR-15, 16, 26           |

A general **Biller** actor can be specialized into ElectroCo, AquaCo and TopUpNet in the eventual use-case diagram.

NetCo should be clearly marked optional if included.

### **Biller communication contracts**

| Property            | ElectroCo            | AquaCo                            | TopUpNet                     | NetCo           |
| ------------------- | -------------------- | --------------------------------- | ---------------------------- | --------------- |
| Service             | Electricity          | Water                             | Mobile top-up                | Internet        |
| Protocol            | REST                 | HTTP                              | REST                         | Batch file      |
| Format              | JSON                 | SOAP-style XML                    | JSON                         | CSV             |
| Behavior            | Synchronous          | Synchronous                       | Asynchronous                 | Daily batch     |
| Response time       | Under 1 second       | 2–4 seconds                       | Final callback minutes later | Next morning    |
| Special requirement | Meter-number inquiry | Reject payments above bill amount | Ignore duplicate callbacks   | No live inquiry |
| Required            | Yes                  | Yes                               | Yes                          | No              |

**Source:** Official brief §2.4, pages 3–4.&#x20;

PayLink Year Work Project - Student Brief(3).pdf



## **A.4 Internal system components — not actors**

The following belong inside PayLink and must not be presented as external actors in the use-case diagram.

| Internal component     | Responsibility                                  |
| ---------------------- | ----------------------------------------------- |
| Payment Service        | Coordinate payment processing.                  |
| Wallet Service         | Reserve, capture, release and credit funds.     |
| Ledger                 | Record financial movements.                     |
| Fraud Checker          | Validate applicable fraud and limit rules.      |
| Fee Calculator         | Calculate fees and commissions.                 |
| Biller Adapter         | Translate between PayLink and biller protocols. |
| Notification Service   | Handle notification delivery and retries.       |
| Retry Scheduler        | Schedule unknown payment status queries.        |
| Reconciliation Service | Compare local payments with settlement records. |
| PostgreSQL             | Persist application and financial records.      |
| Audit Logger           | Record financial and administrative actions.    |

A scheduler is an internal component unless an external scheduling service is explicitly introduced. No such external service is currently required.

# **B. Requirements Review**

## **B.1 Requirements completeness**

The requirements pack contains all 28 functional requirements and preserves their priorities from the official brief.

Must

# **19**

Mandatory functionality

Should

# **7**

Important functionality

Could

# **2**

Optional functionality

28 functional requirements in total. The team has committed to documenting all 28, exceeding the minimum of 25 user stories.

The main problem is not missing requirement IDs. It is that several acceptance criteria and ambiguity summaries need further clarification before they can safely determine system behavior.

## **B.2 Contradictions and ambiguities**

| ID    | Requirement and source               | Problem                                                                                                                                          | Recommended treatment                                                                   |
| ----- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| AM-01 | FR-27; Brief §2.5; Requirements §9.1 | Completed is a final state, but FR-27 allows refund requests for completed payments.                                                             | Preserve the lifecycle. Defer completed-payment refund processing.                      |
| AM-02 | FR-11; Brief §2.5                    | FR-11 acceptance criteria omit `Initiated → Rejected`.                                                                                           | Include this mandatory transition in all relevant diagrams.                             |
| AM-03 | FR-8, FR-15; Brief §2.4              | TopUpNet is a mobile top-up provider, but a conventional outstanding bill inquiry is not defined.                                                | Propose a top-up quote operation; confirm its contract.                                 |
| AM-04 | FR-13, FR-14                         | TopUpNet immediately returns accepted but may take minutes to confirm. The 10-second live timeout does not clearly define the callback deadline. | Distinguish the initial response timeout from asynchronous completion waiting.          |
| AM-05 | FR-16; Requirements §9.4 and Summary | The requirements first mark overlapping promotions unresolved, then suggest simultaneous promotions.                                             | Do not assume approval. Preserve the brief's single-selected-biller rule provisionally. |
| AM-06 | FR-18; Requirements §9.5 and Summary | The daily reset timezone is marked open, then Egypt midnight is suggested.                                                                       | Treat Africa/Cairo midnight as a proposal.                                              |
| AM-07 | FR-18; Brief §2.6                    | It is unclear whether payment limits apply to the bill amount or total including fees.                                                           | Obtain clarification before finalizing limit guards.                                    |
| AM-08 | FR-18, FR-19                         | The exact payment states and attempts counted toward daily and velocity limits are unclear.                                                      | Define the counting policy explicitly.                                                  |
| AM-09 | FR-17                                | The funding wallet for agent-assisted payments is unspecified.                                                                                   | Distinguish the customer, initiating agent and paying wallet.                           |
| AM-10 | FR-13; BR-10                         | Retry times could mean absolute offsets or successive waiting intervals.                                                                         | Confirm the timing interpretation.                                                      |
| AM-11 | FR-14, FR-15                         | Callback identifier, authentication, correlation fields and status-query contracts are unspecified.                                              | Define mock contracts before implementation.                                            |
| AM-12 | FR-22, FR-23; Brief §§2.6, 3.2       | SMS and push are mandatory, but some requirements sections mention only SMS/email. Retry-channel coverage also differs.                          | Preserve mandatory SMS and push; clarify email and push retries.                        |
| AM-13 | BR-12; Brief §2.6                    | Exact decimals are required, but the monetary rounding mode and precision are not specified.                                                     | Propose two-decimal posted amounts and a documented rounding mode.                      |
| AM-14 | FR-8, FR-16, FR-24                   | Fees or bill amounts may change between inquiry and payment confirmation.                                                                        | Introduce a quote validity and confirmation policy.                                     |
| AM-15 | FR-2                                 | Required verification information and approving actor are unspecified.                                                                           | Use simplified verification, pending approval of the workflow.                          |
| AM-16 | FR-21, FR-19                         | Manual account blocks and automatic ten-minute blocks may overlap.                                                                               | Model them separately so expiry cannot remove a manual block.                           |
| AM-17 | FR-26; Brief §2.7                    | An absent settlement record may not prove failure if the file is incomplete.                                                                     | Require authoritative settlement evidence before resolving Unknown as Failed.           |
| AM-18 | NFR-2, NFR-6; Brief §§3.3, 4         | Phase 1 requests measurable NFRs, but the implementation is scheduled for Phase 2.                                                               | Document targets and measurement plans; do not fabricate measured results.              |
| AM-19 | FR-10                                | Idempotency key scope, retention and the exact meaning of original result for an ongoing payment are unspecified.                                | Define the request identity and response replay contract.                               |
| AM-20 | FR-11, FR-12                         | Recovery after an application crash between holding funds and sending a biller request is not defined.                                           | Propose durable dispatch tracking without adding payment states.                        |
| AM-21 | FR-26, FR-28                         | Reconciliation and reporting day boundaries and failure-count definitions are unclear.                                                           | Define reporting semantics independently of payment states.                             |

**Sources:** Official brief §§2.4–2.7; requirements.md §§6, 8, 9 and 10; Team Alignment, Still to Determine Together.&#x20;

requirements(1).md

PayLink_Phase1_Team_Alignment(1).md



## **B.3 Most critical contradiction: FR-27**

The official payment lifecycle states that the following states are final:

- `Completed`
- `Rejected`
- `Refunded`

Therefore, the transition `Completed → Refunded` is not permitted.

However, FR-27 describes a customer requesting a refund for a completed payment, followed by support approval.

These are two fundamentally different concepts.

**Failed-payment refund**

Required

Payment was definitively unsuccessful.

Held funds are returned to the available balance.

Uses `Failed → Refunded`.

Covered by FR-11 and FR-12.

**Completed-payment refund**

Unresolved — Could

Payment was already successfully completed.

May require a separate reversal or compensation workflow.

Cannot modify the existing final state.

Covered by FR-27.

**Recommendation:** The required refund sequence diagram must exclusively represent refunding a failed payment.

FR-27 should remain in the traceability table and ambiguity log but must not introduce any new payment transition. A separate refund-request entity and compensating transaction could be considered later if approved by the team and clarified with the instructor.

## **B.4 Additional document inconsistencies**

| Issue                                                                                | Correct interpretation                                                                       |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Requirements §9.2 describes the three required mock billers as Phase 1 integrations. | Phase 1 designs their integrations; the working integrations are required in Phase 2.        |
| Requirements §3.3 describes event-driven processing as a future enhancement.         | The brief explicitly requires evolution of Notifications and Reconciliation during Phase 2.  |
| Requirements §3.1 and §10 emphasize SMS/email without consistently mentioning push.  | FR-22 requires SMS and push.                                                                 |
| Requirements §3.1 describes reconciliation mainly as preparation.                    | FR-26 is Should, and the final reconciliation hard case is explicitly required by the brief. |
| NFR-6 specifies at least 70% coverage, while final deliverables specify above 70%.   | Preserve the NFR and target strictly above 70% for the final submission.                     |
| Requirements scope includes internet bill payments.                                  | The internet fee strategy must be designed, but NetCo integration remains optional.          |

## **B.5 Established business rules**

These are derived from the official brief §2.6 and requirements.md §8.

| Rule                      | Required behavior                                             |
| ------------------------- | ------------------------------------------------------------- |
| Basic daily limit         | EGP 5,000                                                     |
| Verified daily limit      | EGP 30,000                                                    |
| Minimum single payment    | EGP 5                                                         |
| Maximum single payment    | EGP 10,000                                                    |
| Electricity fee           | EGP 2.50                                                      |
| Water fee                 | EGP 2.50                                                      |
| Mobile top-up fee         | 1.5% of amount, minimum EGP 1                                 |
| Internet fee              | EGP 2 up to and including EGP 200; EGP 4 above                |
| Promotion                 | Zero fee for the selected biller during the configured period |
| Agent commission          | 40% of service fee, credited only on Completed                |
| Velocity rule             | More than 5 payments in 60 seconds triggers a 10-minute block |
| Live biller timeout       | 10 seconds                                                    |
| Unknown payment retries   | Up to 3 status queries, after 1, 5 and 15 minutes             |
| Exhausted payment retries | Await reconciliation; retain held funds                       |
| Notification retries      | 3 retries, then Undelivered                                   |
| Monetary calculations     | Exact decimal arithmetic only                                 |
| Failed-payment refund     | Release held funds to the available balance                   |
| Configuration             | Business-rule values are configurable, not hardcoded          |

requirements(1).md

# **C. Architecture and Module Boundaries**

## **C.1 Architectural style**

**Approved:** Modular monolith with hexagonal architecture principles.

PayLink should initially run as one NestJS backend application with one PostgreSQL database. Internally, it should be divided into independently organized business modules with clear responsibilities, public interfaces and tests.

This approach is appropriate because PayLink needs strong transactional consistency for financial operations, while still allowing individual integrations and business rules to evolve independently.

| Architectural consideration       | Modular monolith                      | Microservices                         |
| --------------------------------- | ------------------------------------- | ------------------------------------- |
| Financial transaction consistency | Easier to maintain                    | More complex distributed transactions |
| Deployment complexity             | Low                                   | Higher                                |
| Development suitability           | Appropriate for a small student team  | Greater operational overhead          |
| Module separation                 | Supported through internal boundaries | Supported through service boundaries  |
| Independent scaling               | Limited                               | Stronger                              |
| Testing and debugging             | Relatively straightforward            | More distributed complexity           |

Starting with microservices would introduce complexity that is unnecessary for the current scope.

The architecture should nevertheless allow Notifications and Reconciliation to evolve toward event-driven processing in Phase 2, as required by the official brief §3.4.

## **C.2 Proposed eight-module architecture**

I recommend using all eight modules described in the official brief rather than combining unrelated responsibilities merely to meet the minimum of six.

## **1**

**Accounts and Wallet**

User accounts, verification, wallets, ledger, top-ups and fund movements.

Required

## **2**

**Biller Catalog**

Service categories, billers, required input fields and activation status.

Required

## **3**

**Payment Processing**

Payment lifecycle, inquiry orchestration, idempotency and financial coordination.

Required

## **4**

**Biller Integration**

External biller adapters, protocol translation, callbacks and status queries.

Required

## **5**

**Fees and Commissions**

Fee strategies, promotional rules and commission calculation.

Required

## **6**

**Notifications**

SMS, push, email capability and notification retries.

Required

## **7**

**Fraud Checks**

Daily limits, single-payment limits, velocity and account-block checks.

Proposed inclusion

## **8**

**Reconciliation**

Settlement records, discrepancy detection and daily reconciliation reports.

Proposed inclusion

The last two are labeled extra modules in the brief. However, their associated functionality includes mandatory limits and mandatory hard-case tests. Including them provides a clearer division of responsibilities.

**Source:** Official brief §3.1, page 7.&#x20;

PayLink Year Work Project - Student Brief(3).pdf



### **Module 1 — Accounts and Wallet**

**Responsibilities:** Account registration, authentication-related account information, authorization roles, verification levels, account blocks, wallet creation, simulated funding, ledger-based balance calculation and safe fund movements.

Proposed public operations:

- `registerCustomer()`
- `upgradeVerification()`
- `getWalletBalance()`
- `getTransactionHistory()`
- `topUpWallet()`
- `holdFunds()`
- `captureFunds()`
- `releaseFunds()`
- `creditCommission()`
- `blockAccount()` and `unblockAccount()`

This module owns the wallet and ledger. No other module may directly modify wallet balances or write unauthorized ledger entries.

**FRs:** FR-1–5, FR-12, FR-17, FR-21, FR-25.

### **Module 2 — Biller Catalog**

**Responsibilities:** Manage service categories, provider definitions, required customer inputs, permitted amount ranges, configuration and biller/service activation.

Proposed public operations:

- `listActiveServices()`
- `listBillers()`
- `getBillerDetails()`
- `getServiceConfiguration()`
- `createBiller()`
- `updateBiller()`
- `disableBiller()`
- `manageService()`

Disabling a biller must prevent new payments without destroying historical records or preventing resolution of existing pending payments.

**FRs:** FR-6, FR-7, FR-8, FR-15.

### **Module 3 — Payment Processing**

This is the main orchestration module.

**Responsibilities:** Coordinate inquiry, confirmation, payment creation, idempotency, fraud validation, wallet holds, biller submission, payment-state transitions, failure recovery and payment history.

Proposed public operations:

- `inquireBill()`
- `initiatePayment()`
- `processBillerOutcome()`
- `resolveUnknownPayment()`
- `refundFailedPayment()`
- `getPaymentDetails()`
- `getPaymentHistory()`

It must not implement XML parsing, HTTP-specific error mapping, notification delivery or direct SQL balance manipulation.

**FRs:** FR-8–14, FR-17, FR-18, FR-20, FR-25, FR-28 and potentially FR-27 after clarification.

### **Module 4 — Biller Integration**

**Responsibilities:** Encapsulate differences between external provider protocols, request/response formats, timeout handling, status queries, callback validation and correlation.

Proposed adapter classes:

| Adapter            | Responsibility                                                    |
| ------------------ | ----------------------------------------------------------------- |
| `ElectroCoAdapter` | REST/JSON electricity integration.                                |
| `AquaCoAdapter`    | SOAP-style XML over HTTP water integration.                       |
| `TopUpNetAdapter`  | REST/JSON mobile top-up and asynchronous callbacks.               |
| `NetCoAdapter`     | Optional CSV batch processing; not part of the required baseline. |

Each adapter translates provider-specific information into a normalized PayLink outcome.

A normalized outcome could represent:

| Integration outcome | Meaning                                                   |
| ------------------- | --------------------------------------------------------- |
| Confirmed           | The biller definitively confirms success.                 |
| Refused             | The biller definitively rejects the payment.              |
| Accepted            | The biller received the request but has not finalized it. |
| Indeterminate       | The result cannot currently be established.               |

These are **integration outcomes, not additional payment states**.

Retries are divided between two responsibilities: Biller Integration performs status queries and handles external communication, while Payment Processing owns payment lifecycle decisions and decides whether an unresolved payment requires another query.

**FRs:** FR-8, FR-9, FR-13–15, FR-26.

### **Module 5 — Fees and Commissions**

**Responsibilities:** Calculate configurable fees, apply promotions, calculate agent commissions and preserve pricing information used by payments.

Proposed public operations:

- `calculateFee()`
- `calculateCommission()`
- `getApplicableFeeRule()`
- `updateFeeRule()`
- `managePromotion()`

This module calculates monetary values. It does not directly credit agent wallets.

**FRs:** FR-8, FR-16, FR-17, FR-24, FR-28.

### **Module 6 — Notifications**

**Responsibilities:** Receive finalized payment events, create notifications, deliver messages, retry unsuccessful delivery and retain notification status.

Proposed public operations:

- `handlePaymentCompleted()`
- `handlePaymentFailed()`
- `sendNotification()`
- `retryNotification()`
- `getNotificationStatus()`

A notification failure must never change a payment's financial outcome.

**FRs:** FR-22, FR-23.

### **Module 7 — Fraud Checks**

**Responsibilities:** Evaluate whether a payment is permitted according to account status, verification level, configured limits and velocity rules.

Proposed rule classes:

| Rule                     | Responsibility                               |
| ------------------------ | -------------------------------------------- |
| `BlockedAccountRule`     | Reject payments from blocked accounts.       |
| `SinglePaymentLimitRule` | Enforce minimum and maximum payment amounts. |
| `DailyLimitRule`         | Enforce Basic and Verified daily limits.     |
| `VelocityRule`           | Detect excessive payment activity.           |

The module returns an approval or rejection decision with a clear reason. It does not control the payment lifecycle or move wallet funds.

For concurrent requests, the relevant limits and account status must be checked inside the same protected transaction as fund reservation.

**FRs:** FR-18, FR-19, FR-21, FR-24.

### **Module 8 — Reconciliation**

**Responsibilities:** Import settlement information, compare it with PayLink payment records, identify discrepancies, generate daily reports and provide authoritative outcomes for eligible Unknown payments.

Proposed public operations:

- `importSettlementFile()`
- `reconcilePayments()`
- `recordDiscrepancy()`
- `getReconciliationReport()`

Reconciliation must not directly modify a payment state or wallet balance. It submits verified outcomes to Payment Processing.

**FRs:** FR-13, FR-26, FR-28.

## **C.3 Cross-cutting responsibilities**

The following capabilities should be shared infrastructure or application-level facilities, rather than additional business modules introduced just to increase the module count.

| Capability                       | Purpose                                                        |
| -------------------------------- | -------------------------------------------------------------- |
| Authentication and authorization | Identify actors and enforce permissions.                       |
| Audit logging                    | Record administrative actions and money movements.             |
| Transaction management           | Maintain atomic consistency across affected financial records. |
| Event publishing                 | Communicate finalized payment outcomes.                        |
| Background scheduling            | Perform retries and reconciliation tasks.                      |
| Exact-decimal arithmetic         | Provide consistent monetary operations.                        |
| Configuration                    | Manage adjustable business rules.                              |

Audit logging is particularly important because FR-25 applies across several modules.

## **C.4 Module dependencies**

| Module               | Uses                                                                                              | Reason                                        |
| -------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Accounts and Wallet  | Persistence and audit ports                                                                       | Store accounts and financial movements.       |
| Biller Catalog       | Persistence and audit ports                                                                       | Store and manage provider configuration.      |
| Payment Processing   | Accounts and Wallet, Catalog, Fraud Checks, Fees and Commissions, Biller Integration public ports | Coordinate the complete payment flow.         |
| Biller Integration   | Catalog configuration and provider clients                                                        | Select adapters and communicate externally.   |
| Fees and Commissions | Configuration and persistence ports                                                               | Calculate and manage configurable fees.       |
| Notifications        | Payment outcome events and notification provider ports                                            | Send notifications independently.             |
| Fraud Checks         | Account and payment-usage read interfaces                                                         | Evaluate limits, activity and account status. |
| Reconciliation       | Payment queries, outcome-resolution port and settlement adapters                                  | Compare and safely resolve payment outcomes.  |

### **Dependency rules**

Payment Processing may orchestrate other modules, but those modules should not depend on the concrete Payment Service implementation.

For example:

- TopUpNet callback handling invokes an inbound payment-outcome port rather than directly updating the payment table.
- Fraud Checks receives relevant account and payment-usage information through a read interface or validation context, avoiding a circular dependency.
- Notifications subscribes to payment events rather than being directly responsible for payment completion.
- Reconciliation requests valid state transitions through Payment Processing.

The application composition root is responsible for connecting these dependencies.

## **C.5 Hexagonal ports and adapters**

Each module should separate its business logic from framework and infrastructure concerns.

| Layer             | Responsibility                                   | PayLink examples                                            |
| ----------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| Domain            | Business entities, invariants and calculations   | Payment, Wallet, Money, FeeStrategy                         |
| Application       | Coordinate business use cases                    | PayBillService, ReconciliationService                       |
| Inbound ports     | Operations exposed by the application            | Initiate payment, resolve outcome, refund failure           |
| Outbound ports    | Interfaces required by business logic            | Repositories, biller gateway, notification gateway          |
| Inbound adapters  | Convert external requests into application calls | REST controllers, callback controllers, scheduler handlers  |
| Outbound adapters | Implement external communication and persistence | PostgreSQL repositories, ElectroCoAdapter, SMS mock adapter |

### **Proposed important ports**

| Port                  | Type                    | Purpose                                                      |
| --------------------- | ----------------------- | ------------------------------------------------------------ |
| `PaymentUseCase`      | Inbound                 | Initiate and retrieve payments.                              |
| `PaymentOutcomePort`  | Inbound                 | Process confirmed, refused or indeterminate outcomes.        |
| `WalletOperations`    | Module public interface | Safely perform financial operations.                         |
| `BillerGateway`       | Outbound                | Obtain quotes/inquiries, submit payments and query outcomes. |
| `PaymentRepository`   | Outbound                | Persist and retrieve payments.                               |
| `WalletRepository`    | Outbound                | Retrieve and lock wallet records.                            |
| `LedgerRepository`    | Outbound                | Append and query ledger entries.                             |
| `NotificationGateway` | Outbound                | Deliver notifications.                                       |
| `SettlementSource`    | Outbound                | Obtain normalized settlement records.                        |
| `AuditPort`           | Outbound                | Record auditable actions.                                    |
| `EventPublisher`      | Outbound                | Publish application events.                                  |
| `TransactionManager`  | Outbound                | Coordinate atomic database operations.                       |

Because JavaScript is the approved language, these interfaces are conceptual contracts represented in UML. They do not require TypeScript's `interface` syntax.

## **C.6 External biller extensibility**

The official brief specifies a Phase 2 change request for ElectroCo:

| Change                                 | Responsible component |
| -------------------------------------- | --------------------- |
| External API field names change        | ElectroCoAdapter      |
| Amounts change from pounds to piasters | ElectroCoAdapter      |
| Requests require signatures            | ElectroCoAdapter      |

PayLink's internal Money representation, wallet accounting, payment lifecycle and fee calculations must remain unchanged.

Adding a new biller with behavior supported by the normalized gateway contract should require only a new adapter and configuration.

This directly supports the modifiability requirement and the eighth mandatory hard-case test.

## **C.7 Asynchronous processing**

Two asynchronous flows are particularly relevant.

### **Flow 1 — TopUpNet payment completion**

1. PayLink creates the payment and holds its funds.
2. TopUpNet acknowledges the payment request.
3. PayLink retains the funds and awaits the final outcome.
4. TopUpNet sends a callback minutes later.
5. PayLink validates and correlates the callback.
6. Payment Processing finalizes or rejects the payment outcome according to the permitted transitions.
7. Duplicate callbacks are logged and produce no additional financial movements.

### **Flow 2 — Notifications and reconciliation**

**Proposed:** Use internal application events and durable PostgreSQL-backed work records initially.

Payment completion and failure are recorded independently of notification delivery. Reconciliation can similarly submit outcome-resolution events without directly modifying financial records.

For Phase 2, these flows can evolve toward a broker-backed or event-bus architecture.

No Redis, Kafka, RabbitMQ or other specific infrastructure technology needs to be approved at this stage. The architecture must permit the required evolution, but introducing a particular broker now would be premature.

## **C.8 Non-functional requirements**

The six NFRs must remain measurable.

| NFR                 | Required target                                           | Architectural response                                                                              | Verification                                               |
| ------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| NFR-1 Correctness   | Zero double charges and zero negative balances            | Atomic transactions, wallet locking, idempotency constraints and valid state transitions            | Duplicate-request and concurrent-payment integration tests |
| NFR-2 Performance   | 100 payments/sec for 1 minute                             | Short DB transactions, indexed queries, asynchronous I/O and no biller calls while holding DB locks | Sustained load test against mock billers                   |
| NFR-3 Resilience    | Other billers remain operational during a biller outage   | Independent adapters, per-biller timeout and bounded concurrent requests                            | Simulate one biller failing while others continue          |
| NFR-4 Modifiability | New biller changes only Integration and configuration     | Ports and adapters, adapter factory and configuration-driven routing                                | Add a mock biller and inspect changed files                |
| NFR-5 Auditability  | 100% of money movements include who, when and why         | Immutable financial records and transactional audit creation                                        | Compare ledger entries with audit records                  |
| NFR-6 Testability   | At least 70% domain line coverage; final target above 70% | Pure domain logic, injected dependencies and replaceable adapters                                   | Unit tests and CI coverage reports                         |

requirements(1).md

For NFR-2, the target corresponds to processing 6,000 payment requests over a one-minute test. The measurement must distinguish accepted asynchronous requests from genuinely completed payments, since TopUpNet may not finalize a payment within that minute.

This requires a documented workload definition before the final performance test.

**Current status:** These are design targets and verification plans, not measured achievements. The application is not being implemented or benchmarked in this stage.

## **C.9 Proposed REST API foundation**

Although an API diagram is not one of the six required artifacts, defining candidate API operations now helps ensure the architecture supports the final minimum of 20 endpoints.

| #  | Method | Proposed endpoint                      | Module                           |
| -- | ------ | -------------------------------------- | -------------------------------- |
| 1  | POST   | `/auth/register`                       | Accounts                         |
| 2  | POST   | `/auth/login`                          | Accounts                         |
| 3  | PATCH  | `/accounts/:id/verification`           | Accounts                         |
| 4  | GET    | `/wallets/me`                          | Wallet                           |
| 5  | GET    | `/wallets/me/transactions`             | Wallet                           |
| 6  | POST   | `/wallets/me/top-ups`                  | Wallet                           |
| 7  | POST   | `/agents/cash-deposits`                | Wallet                           |
| 8  | GET    | `/services`                            | Catalog                          |
| 9  | GET    | `/billers`                             | Catalog                          |
| 10 | GET    | `/billers/:id`                         | Catalog                          |
| 11 | POST   | `/admin/billers`                       | Catalog                          |
| 12 | PATCH  | `/admin/billers/:id`                   | Catalog                          |
| 13 | POST   | `/admin/services`                      | Catalog                          |
| 14 | PATCH  | `/admin/services/:id`                  | Catalog                          |
| 15 | POST   | `/bill-inquiries`                      | Payment                          |
| 16 | POST   | `/payments`                            | Payment                          |
| 17 | GET    | `/payments/:reference`                 | Payment                          |
| 18 | GET    | `/payments`                            | Payment                          |
| 19 | GET    | `/support/payments/:reference`         | Payment                          |
| 20 | GET    | `/support/payments/:reference/history` | Payment                          |
| 21 | POST   | `/callbacks/:billerCode`               | Integration                      |
| 22 | POST   | `/support/accounts/:id/block`          | Accounts                         |
| 23 | POST   | `/support/accounts/:id/unblock`        | Accounts                         |
| 24 | PATCH  | `/admin/fee-rules/:id`                 | Fees                             |
| 25 | PATCH  | `/admin/limit-rules/:id`               | Fraud                            |
| 26 | POST   | `/admin/promotions`                    | Fees                             |
| 27 | GET    | `/support/reconciliation/reports`      | Reconciliation                   |
| 28 | GET    | `/admin/daily-summary`                 | Reporting through module queries |

These are **28 candidate endpoints**, not finalized API contracts.

The proposed API surface exceeds the required minimum without depending on the unresolved completed-payment refund workflow.

`refundFailedPayment()` is an internal application operation, not an unrestricted public refund endpoint. The system performs it when failure is confirmed.

# **D. Domain Model Foundation**

## **D.1 Modeling principles**

Following Lab 1, the domain class diagram should represent business objects, their responsibilities, attributes, behavior and meaningful relationships.

It should not become a complete NestJS implementation diagram containing every controller, database adapter, DTO and framework class.

The important principles are encapsulation, abstraction, polymorphism, meaningful ownership and correct multiplicities. Lab 1, pages 2–3, distinguishes associations, aggregation, composition and generalization based on their actual semantics, not merely their visual symbols.&#x20;

Lab 1(1).pdf



## **D.2 Proposed core domain entities**

### **Accounts and wallet entities**

| Class         | Important attributes                                                                           | Important operations                                                            |
| ------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `UserAccount` | id, identifier, role, verificationLevel, manualBlockStatus, blockedUntil                       | upgradeVerification(), block(), unblock(), isBlocked()                          |
| `Wallet`      | id, ownerId, currency                                                                          | getAvailableBalance(), getHeldBalance(), hold(), capture(), release(), credit() |
| `LedgerEntry` | id, walletId, movementType, amount, availableDelta, heldDelta, transactionReference, createdAt | Immutable after creation                                                        |
| `WalletTopUp` | id, walletId, agentId, amount, method, status, reference                                       | confirm(), reject()                                                             |
| `FundHold`    | id, walletId, paymentId, amount, status, createdAt                                             | capture(), release()                                                            |

### **Biller and service entities**

| Class             | Important attributes                                                                 | Important operations              |
| ----------------- | ------------------------------------------------------------------------------------ | --------------------------------- |
| `ServiceCategory` | id, name, active                                                                     | enable(), disable()               |
| `Biller`          | id, name, adapterCode, active                                                        | enable(), disable()               |
| `BillerService`   | id, billerId, categoryId, requiredInputFields, minAmount, maxAmount, active          | validateInput(), validateAmount() |
| `BillInquiry`     | id, serviceId, customerId, accountReference, billAmount, quotedFee, total, expiresAt | isValid(), calculateTotal()       |

### **Payment entities**

| Class                  | Important attributes                                                                                                                         | Important operations                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `Payment`              | id, reference, customerId, payerWalletId, agentId, serviceId, billAmount, serviceFee, totalAmount, commissionAmount, status, billerReference | holdFunds(), markSent(), complete(), fail(), markUnknown(), reject(), refund() |
| `PaymentStateChange`   | id, paymentId, previousState, newState, reason, timestamp                                                                                    | Immutable record                                                               |
| `PaymentRetry`         | id, paymentId, attemptNumber, scheduledAt, result, executedAt                                                                                | schedule(), recordResult()                                                     |
| `BillerCallbackRecord` | id, paymentId, billerId, externalEventId, receivedAt, outcome, processingResult                                                              | recordProcessingResult()                                                       |

The Payment entity controls legal state transitions.

Its operations must reject invalid transitions rather than exposing a generic public method that permits arbitrary assignment of the payment status.

### **Fee and fraud entities**

| Class       | Important attributes                                                     | Important operations    |
| ----------- | ------------------------------------------------------------------------ | ----------------------- |
| `FeeRule`   | id, categoryId, feeType, configuredValues, version                       | validateConfiguration() |
| `Promotion` | id, billerId, startDate, endDate, active                                 | isApplicable()          |
| `LimitRule` | id, verificationLevel, dailyLimit, minimumAmount, maximumAmount, version | validateAmount()        |

A separate Commission entity is not necessary for the initial design. The commission amount can be captured on the Payment, with the actual credit represented by ledger entries linked to the payment.

### **Notifications and reconciliation entities**

| Class                       | Important attributes                                                       | Important operations                                |
| --------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------- |
| `Notification`              | id, paymentId, recipientId, channel, status, retryCount, nextRetryAt       | markDelivered(), recordFailure(), markUndelivered() |
| `SettlementRecord`          | id, billerId, externalReference, amount, outcome, settlementDate           | Represent normalized external settlement data       |
| `ReconciliationReport`      | id, billerId, reportDate, generatedAt                                      | addDiscrepancy(), calculateSummary()                |
| `ReconciliationDiscrepancy` | id, reportId, paymentId, settlementRecordId, discrepancyType, reviewStatus | markReviewed()                                      |
| `AuditRecord`               | id, actorId, actorType, action, reason, entityReference, timestamp         | Immutable record                                    |

These classes form a candidate domain and supporting record model. The eventual class diagram should emphasize domain entities and the most important interfaces; operational persistence records can be represented more fully in the ER diagram to avoid clutter.

## **D.3 User-role modeling decision**

There are two reasonable approaches.

| Approach                                                                 | Benefit                                      | Drawback                                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------- |
| Separate Customer, Agent, Admin and Support classes inheriting from User | Visually demonstrates UML generalization     | May introduce unnecessary classes when differences are mainly permissions |
| One UserAccount with a Role enumeration                                  | Simpler authorization and relational mapping | Requires explicit role-based invariants                                   |

**Proposed decision:** Use a single `UserAccount` entity with role-based authorization.

Roles:

- Customer
- Agent
- Administrator
- Support

Verification levels: Basic and Verified.

Verification level is not a role. A Verified customer remains a customer but has a different daily payment limit.

The initial proposal assumes one primary role per account. If the team requires multiple roles per account, the relational model can be extended with a role-assignment table.

## **D.4 Value objects and enumerations**

| Value object / enumeration | Responsibility                                                        |
| -------------------------- | --------------------------------------------------------------------- |
| `Money`                    | Represent an exact-decimal EGP amount and safe arithmetic operations. |
| `PaymentQuote`             | Represent bill amount, fee, total and pricing validity information.   |
| `BillerOutcome`            | Represent normalized provider response information.                   |
| `PaymentStatus`            | Restrict payments to the eight official states.                       |
| `Role`                     | Represent user authorization category.                                |
| `VerificationLevel`        | Basic or Verified.                                                    |
| `ServiceType`              | Electricity, Water, Mobile Top-up, Internet.                          |
| `LedgerMovementType`       | Categorize wallet accounting operations.                              |
| `TopUpMethod`              | Simulated Card or Agent Cash.                                         |
| `NotificationChannel`      | SMS, Push, Email.                                                     |

A conceptual `Money` value object is especially important because JavaScript's normal floating-point `Number` arithmetic must not be used for monetary calculations.

## **D.5 Proposed interfaces**

| Interface             | Implementations                                                             |
| --------------------- | --------------------------------------------------------------------------- |
| `BillerGateway`       | ElectroCoAdapter, AquaCoAdapter, TopUpNetAdapter                            |
| `FeeStrategy`         | FixedFeeStrategy, PercentageFeeStrategy, TieredFeeStrategy, ZeroFeeStrategy |
| `FraudRule`           | BlockedAccountRule, SinglePaymentLimitRule, DailyLimitRule, VelocityRule    |
| `PaymentState`        | State-specific behavior representing the official payment states            |
| `NotificationGateway` | Mock SMS, Push and optionally Email adapters                                |

These interfaces demonstrate polymorphism and dependency inversion without requiring provider-specific behavior inside the core Payment entity.

## **D.6 Relationships and multiplicities**

The following are proposed relationships for the eventual class diagram.

| Class A                  | Class B                   | Multiplicity A : B | Relationship | Justification                                               |
| ------------------------ | ------------------------- | ------------------ | ------------ | ----------------------------------------------------------- |
| UserAccount              | Wallet                    | 1 : 0..1           | Association  | Customers and agents have wallets; staff may not.           |
| UserAccount              | Payment                   | 1 : 0..\*          | Association  | A customer may be associated with many payments.            |
| UserAccount (agent role) | Payment                   | 0..1 : 0..\*       | Association  | A payment can optionally involve an agent.                  |
| Wallet                   | Payment                   | 1 : 0..\*          | Association  | Each payment draws funds from one paying wallet.            |
| Wallet                   | LedgerEntry               | 1 : 0..\*          | Association  | Each entry records a movement for one wallet.               |
| Wallet                   | WalletTopUp               | 1 : 0..\*          | Association  | A wallet may receive multiple funding transactions.         |
| Wallet                   | FundHold                  | 1 : 0..\*          | Association  | Funds may be reserved for multiple distinct payments.       |
| Payment                  | FundHold                  | 1 : 0..1           | Association  | Rejected payments may never create a hold.                  |
| Payment                  | LedgerEntry               | 0..1 : 0..\*       | Association  | Some entries belong to payments; others belong to top-ups.  |
| Payment                  | PaymentStateChange        | 1 : 1..\*          | Composition  | The payment owns its lifecycle history.                     |
| Payment                  | PaymentRetry              | 1 : 0..\*          | Association  | Only payments requiring status queries have retry records.  |
| Payment                  | BillerCallbackRecord      | 0..1 : 0..\*       | Association  | A received callback may initially be unmatched or invalid.  |
| Biller                   | BillerService             | 1 : 0..\*          | Association  | A provider may offer several services.                      |
| ServiceCategory          | BillerService             | 1 : 0..\*          | Association  | A category may contain multiple provider services.          |
| BillerService            | BillInquiry               | 1 : 0..\*          | Association  | A service can receive multiple inquiries.                   |
| UserAccount              | BillInquiry               | 1 : 0..\*          | Association  | Inquiries belong to a customer.                             |
| BillerService            | Payment                   | 1 : 0..\*          | Association  | A payment targets one particular service.                   |
| BillInquiry              | Payment                   | 1 : 0..1           | Association  | Proposed single-use quote policy.                           |
| ServiceCategory          | FeeRule                   | 1 : 0..\*          | Association  | A category can retain historical rule versions.             |
| Biller                   | Promotion                 | 1 : 0..\*          | Association  | A biller may have multiple historical promotions.           |
| Payment                  | Notification              | 1 : 0..\*          | Association  | Each finalized payment may generate multiple notifications. |
| Biller                   | SettlementRecord          | 1 : 0..\*          | Association  | Each settlement record comes from one biller.               |
| Biller                   | ReconciliationReport      | 1 : 0..\*          | Association  | Reports may be generated for multiple dates.                |
| ReconciliationReport     | ReconciliationDiscrepancy | 1 : 0..\*          | Composition  | Discrepancies are owned by the report.                      |

### **Important multiplicity constraints**

A customer or agent must have exactly one personal wallet under the proposed role model. An Administrator or Support Employee need not have a wallet.

A payment can have many lifecycle-history records but must have exactly one current payment state.

A payment must have at most one fund hold. Releasing or capturing it twice is forbidden.

An unresolved or invalid callback may not have a matched payment, which is why callback records permit an optional payment reference.

### **Why Wallet–LedgerEntry should not use composition**

Lab 1 explains that composition implies strong whole-part lifecycle ownership.

Financial ledger entries must remain available for audit even if a wallet is closed or an account is deactivated. Therefore, a regular association with a non-null wallet reference and restricted deletion is more appropriate here.

Similarly, composition used for payment state history is a conceptual ownership relationship; it must not be implemented as unrestricted cascading deletion of financial records.

## **D.7 Critical domain invariants**

| Entity       | Invariant                                                                              |
| ------------ | -------------------------------------------------------------------------------------- |
| Wallet       | Available and held balances never become negative.                                     |
| LedgerEntry  | Recorded entries are never overwritten to correct a financial mistake.                 |
| FundHold     | A hold can be captured or released once, never both.                                   |
| Payment      | Exactly one current status from the official state set.                                |
| Payment      | Total amount equals bill amount plus service fee.                                      |
| Payment      | No biller submission before funds are successfully held.                               |
| Payment      | Unknown is not equivalent to Failed.                                                   |
| Payment      | Completed, Rejected and Refunded cannot transition to other states.                    |
| Payment      | Idempotent retries cannot cause duplicate holds or charges.                            |
| Payment      | Agent commission is credited only after confirmed completion.                          |
| BillInquiry  | The confirmed payment must correspond to the reviewed quote or a newly accepted quote. |
| Notification | Notification failure cannot reverse a completed payment.                               |
| UserAccount  | Expiry of an automatic block must not remove a manual block.                           |

# **E. Payment Lifecycle**

## **E.1 Official payment states**

The payment lifecycle in the official student brief §2.5 is authoritative.

There are exactly **eight permitted payment states**.

| State          | Meaning                                                          | Financial position                                           |
| -------------- | ---------------------------------------------------------------- | ------------------------------------------------------------ |
| `Initiated`    | Payment request has been created and awaits validation.          | No funds held.                                               |
| `Rejected`     | Fraud checks failed or sufficient funds were unavailable.        | No funds held or charged.                                    |
| `FundsHeld`    | Required funds have been reserved.                               | Amount moved from available to held.                         |
| `SentToBiller` | Payment request has been sent to the external provider.          | Funds remain held.                                           |
| `Unknown`      | Final payment outcome cannot currently be determined.            | Funds remain held.                                           |
| `Completed`    | Biller has definitively confirmed success.                       | Held funds captured; fee and applicable commission recorded. |
| `Failed`       | Biller failure or non-payment has been definitively established. | Hold awaits release.                                         |
| `Refunded`     | Funds from the failed payment have been returned.                | Held funds released to available balance.                    |

**Final states**

**Completed**

Success

**Rejected**

No money held

**Refunded**

Funds returned

`Failed` is not a final state because it must transition to `Refunded` when the hold is released.

## **E.2 Official allowed transitions**

There are exactly **nine permitted transitions** between the eight states.

| # | From         | Triggering event                                                 | To           |
| - | ------------ | ---------------------------------------------------------------- | ------------ |
| 1 | Initiated    | Fraud checks pass and sufficient wallet funds exist              | FundsHeld    |
| 2 | Initiated    | Fraud checks fail or funds are insufficient                      | Rejected     |
| 3 | FundsHeld    | Request sent to biller                                           | SentToBiller |
| 4 | SentToBiller | Biller confirms payment                                          | Completed    |
| 5 | SentToBiller | Biller refuses payment                                           | Failed       |
| 6 | SentToBiller | No answer within timeout                                         | Unknown      |
| 7 | Unknown      | Biller later confirms through callback, retry or settlement file | Completed    |
| 8 | Unknown      | Biller later refuses or reconciliation establishes no payment    | Failed       |
| 9 | Failed       | Hold released to wallet                                          | Refunded     |

**Source:** Official student brief §2.5, pages 4–5.&#x20;

PayLink Year Work Project - Student Brief(3).pdf



These nine transitions must be reproduced exactly in the payment state diagram.

No additional payment states should be introduced.

## **E.3 Transition guards and financial effects**

| Transition               | Guard                                                           | Financial effect                                         |
| ------------------------ | --------------------------------------------------------------- | -------------------------------------------------------- |
| Initiated → FundsHeld    | Account authorized, checks passed, sufficient available balance | Move total amount from available to held                 |
| Initiated → Rejected     | Fraud/limit check fails or funds insufficient                   | No financial movement                                    |
| FundsHeld → SentToBiller | Valid hold exists and biller request is sent                    | No additional movement                                   |
| SentToBiller → Completed | Definitive success and active hold                              | Capture held funds, record fee and applicable commission |
| SentToBiller → Failed    | Definitive refusal                                              | Record failure; initiate hold release                    |
| SentToBiller → Unknown   | Required timeout without an established response                | Keep hold unchanged                                      |
| Unknown → Completed      | Authoritative confirmation                                      | Capture hold, record fee and applicable commission once  |
| Unknown → Failed         | Authoritative refusal or definitive reconciliation evidence     | Record failure; initiate hold release                    |
| Failed → Refunded        | Hold successfully released                                      | Move held funds back to available balance                |

Payment state changes, related financial movements and audit records must be committed atomically where they represent one operation.

## **E.4 Forbidden transitions**

| Transition            | Why it is forbidden                                              |
| --------------------- | ---------------------------------------------------------------- |
| Initiated → Completed | Skips validation, fund reservation and biller submission.        |
| Initiated → Refunded  | No funds have been held.                                         |
| Rejected → Completed  | Rejected is final.                                               |
| FundsHeld → Completed | Skips SentToBiller.                                              |
| FundsHeld → Refunded  | Not included in the official lifecycle.                          |
| Unknown → Refunded    | Uncertain outcomes must not be automatically refunded.           |
| Failed → Completed    | Not permitted by the brief; discrepancies require investigation. |
| Completed → Refunded  | Completed is final.                                              |
| Refunded → Completed  | Refunded is final.                                               |

A duplicate callback or unsuccessful status query is not a state transition. It is a recorded event that may leave the state unchanged.

## **E.5 Proposed pay-a-bill sequence foundation**

The eventual payment sequence diagram should follow the following interaction order.

| Step | Responsible participant | Action                                                                             |
| ---- | ----------------------- | ---------------------------------------------------------------------------------- |
| 1    | Customer or Agent       | Select service, biller and account identifier.                                     |
| 2    | Payment Service         | Validate input using Biller Catalog.                                               |
| 3    | Biller Integration      | Obtain bill inquiry or supported quote through the selected adapter.               |
| 4    | Fees and Commissions    | Calculate fee and total.                                                           |
| 5    | Payment Service         | Return quote for customer confirmation.                                            |
| 6    | Customer or Agent       | Confirm payment with an idempotency key.                                           |
| 7    | Payment Service         | Validate request identity and create Initiated payment once.                       |
| 8    | Fraud Checks            | Evaluate account status, limits and velocity.                                      |
| 9    | Wallet Service          | Lock relevant records and verify available funds.                                  |
| 10   | Payment Service         | Transition to FundsHeld and record the hold atomically, or transition to Rejected. |
| 11   | Biller Integration      | Send the request with a stable unique payment reference.                           |
| 12   | Payment Service         | Record SentToBiller in coordination with dispatch.                                 |
| 13   | Biller                  | Return confirmation, refusal, acceptance or no answer.                             |
| 14   | Payment Service         | Apply the appropriate official transition.                                         |
| 15   | Wallet Service          | Capture or release funds only when permitted.                                      |
| 16   | Audit facility          | Persist financial and lifecycle audit records.                                     |
| 17   | Notification Service    | Process finalized outcome notifications asynchronously.                            |
| 18   | Customer or Agent       | Receive or retrieve payment reference and current outcome.                         |

Steps involving the biller request and recording SentToBiller require careful coordination so an immediate or asynchronous response cannot bypass the state model.

The sequence diagram should use alternatives for:

- Duplicate idempotency key.
- Failed fraud checks or insufficient funds.
- Confirmed success.
- Confirmed failure.
- Timeout.
- TopUpNet asynchronous acceptance and later callback.

It should not imply that every successful HTTP response means a successfully completed payment.

## **E.6 Financial accounting example**

Using the electricity payment example in the official brief §2.2:

Example — Basic customer paying an ElectroCo bill

Bill amount

# **350.00**

EGP

Service fee

# **2.50**

EGP

Total payable

# **352.50**

EGP

Assumed starting wallet balance: EGP 1,000.00

**Before payment**

Available: 1000.00 · Held: 0.00 · Spent: 0.00 EGP

**FundsHeld**

Available: 647.50 · Held: 352.50 · Spent: 0.00 EGP

**Unknown**

Available: 647.50 · Held: 352.50 · Spent: 0.00 EGP

**Completed (success branch)**

Available: 647.50 · Held: 0.00 · Spent: 352.50 EGP

**Refunded (failure branch)**

Available: 1000.00 · Held: 0.00 · Spent: 0.00 EGP

Available

Held

Spent

Completed and Refunded are alternative outcomes, not successive states.

Notice that holding the funds does not spend them.

If the payment completes, the held balance decreases by EGP 352.50, but the available balance is not deducted again.

If the payment definitively fails, EGP 352.50 is returned from held funds to available funds.

If the payment remains Unknown, both balances remain unchanged until the outcome is established.

## **E.7 TopUpNet asynchronous behavior**

TopUpNet requires special attention because its first response indicates acceptance rather than completion.

| Event                                     | Proposed lifecycle handling                 |
| ----------------------------------------- | ------------------------------------------- |
| Payment submitted                         | FundsHeld → SentToBiller                    |
| TopUpNet returns accepted                 | Remain SentToBiller                         |
| Later success callback                    | SentToBiller → Completed                    |
| Later failure callback                    | SentToBiller → Failed → Refunded            |
| No initial answer within 10 seconds       | SentToBiller → Unknown                      |
| Success callback while Unknown            | Unknown → Completed                         |
| Failure callback while Unknown            | Unknown → Failed → Refunded                 |
| Duplicate success callback                | No transition or repeated financial effect  |
| Contradictory callback after finalization | Record discrepancy; no forbidden transition |

**Unresolved:** The brief does not explicitly specify how long an accepted TopUpNet request may wait for its final callback before being considered overdue.

A separate callback waiting deadline may be needed. Its value and relationship to the official timeout transition require approval.

Do not introduce `Accepted`, `Pending`, `Processing` or `AwaitingCallback` as new PaymentStatus values. Acceptance and callback-waiting information can be stored as integration metadata.

## **E.8 Unknown payment retries**

The retry mechanism must perform status queries rather than blindly resubmitting the original payment request.

| Event                                  | Required result                          |
| -------------------------------------- | ---------------------------------------- |
| Initial timeout                        | Mark Unknown and retain hold.            |
| First retry after 1 minute             | Query biller status.                     |
| Second retry after 5 minutes           | Query biller status if still unresolved. |
| Third retry after 15 minutes           | Query biller status if still unresolved. |
| Biller confirms success                | Complete payment and capture hold once.  |
| Biller confirms refusal                | Fail payment and release hold.           |
| No definitive result after all retries | Remain Unknown and await reconciliation. |

The interpretation of the retry intervals as absolute or successive remains unresolved.

Exhausting retries is not evidence that the payment failed.

## **E.9 Refund-a-failed-payment sequence foundation**

The required refund sequence diagram should begin with a definitively failed payment, not a completed or Unknown payment.

| Step | Participant                          | Action                                                                |
| ---- | ------------------------------------ | --------------------------------------------------------------------- |
| 1    | Biller Integration or Reconciliation | Supply definitive failure information.                                |
| 2    | Payment Service                      | Validate the reference and current payment state.                     |
| 3    | Payment Service                      | Record the valid transition to Failed.                                |
| 4    | Wallet Service                       | Lock wallet and hold records.                                         |
| 5    | Wallet Service                       | Verify the hold has not been captured or released.                    |
| 6    | Wallet Service                       | Release held amount to available funds.                               |
| 7    | Ledger                               | Record the release.                                                   |
| 8    | Payment Service                      | Transition Failed to Refunded.                                        |
| 9    | Audit facility                       | Record reason, timestamp and responsible actor.                       |
| 10   | Database transaction                 | Commit the release, Refunded status and related records consistently. |
| 11   | Notification Service                 | Process the customer failure notification.                            |

The failure notification required by FR-22 can be triggered by confirmed failure. The eventual message must not claim that the money has already been returned until the release is committed.

If recording the release fails, the transaction must roll back. The payment remains Failed and the operation can be retried safely.

**Refunding a failed payment is mandatory and should happen automatically. Support approval is not required for releasing a failed payment's held funds.**

## **E.10 Crash-recovery ambiguity**

There is a distributed consistency problem between PayLink's database and external biller communication:

- PayLink may successfully hold funds but crash before sending the request.
- PayLink may send the request successfully but crash before recording the response.
- A callback may arrive before the local dispatch metadata has been fully recorded.

**Proposed solution:** Store durable dispatch records and stable biller references. Recover unfinished work and correlate results without blindly sending another financial payment.

The design must ensure that SentToBiller is recorded before processing a biller outcome.

A definitive inability to dispatch from FundsHeld is an unresolved lifecycle case because the official brief does not allow FundsHeld to transition directly to Failed or Refunded.

This requires clarification rather than adding an unauthorized transition.

# **F. Design Patterns**

The official brief requires at least five justified design patterns. I recommend six primary patterns because each addresses a concrete PayLink requirement and matches patterns suggested by the brief.

## **F.1 Recommended patterns**

**1. Adapter — Structural**

**Problem:** ElectroCo, AquaCo and TopUpNet use different protocols and response formats.

**Application:** ElectroCoAdapter, AquaCoAdapter and TopUpNetAdapter implement the normalized BillerGateway contract.

**Benefit:** Adding or changing a biller does not require rewriting payment logic.

FR-15 · NFR-4 · ElectroCo v2 change request

**2. Factory — Creational**

**Problem:** Payment Processing must obtain the correct biller adapter without provider-specific selection logic.

**Application:** A BillerAdapterFactory resolves an adapter using the configured adapter code.

**Benefit:** Adapter creation or resolution is centralized in Biller Integration.

FR-15 · NFR-4

**3. Strategy — Behavioral**

**Problem:** Fee calculation varies by service category and promotion.

**Application:** FixedFeeStrategy, PercentageFeeStrategy, TieredFeeStrategy and ZeroFeeStrategy implement FeeStrategy.

**Benefit:** New or modified fee algorithms remain isolated from payment orchestration.

FR-16 · FR-24

**4. State — Behavioral**

**Problem:** Different payment states permit different operations.

**Application:** Payment delegates state-dependent transition behavior to representations of its eight official states.

**Benefit:** Invalid transitions are rejected and lifecycle behavior remains centralized and testable.

FR-11 · FR-12 · FR-13 · FR-14

**5. Chain of Responsibility — Behavioral**

**Problem:** Payments must pass several independent validation rules.

**Application:** Account block, single-payment limit, daily limit and velocity rules form a validation chain.

**Benefit:** Rules can be independently tested, changed and reordered without restructuring payment orchestration.

FR-18 · FR-19 · FR-21

**6. Observer — Behavioral**

**Problem:** Notification processing should react to payment outcomes without affecting financial completion.

**Application:** Notifications subscribes to PaymentCompleted and PaymentFailed events.

**Benefit:** Separates financial processing from notifications and prepares the system for event-driven evolution.

FR-22 · FR-23 · NFR-3

## **F.2 Pattern-to-module mapping**

| Pattern                 | Module                             | Main participants                           |
| ----------------------- | ---------------------------------- | ------------------------------------------- |
| Adapter                 | Biller Integration                 | BillerGateway and concrete adapters         |
| Factory                 | Biller Integration                 | BillerAdapterFactory                        |
| Strategy                | Fees and Commissions               | FeeStrategy and concrete fee strategies     |
| State                   | Payment Processing                 | Payment and PaymentState implementations    |
| Chain of Responsibility | Fraud Checks                       | FraudRule and validation handlers           |
| Observer                | Notifications / Payment Processing | EventPublisher and notification subscribers |

Factory selection should be configuration-driven. A simplistic factory that requires Payment Processing to know every concrete biller type would defeat the purpose.

Similarly, storing a status enumeration alone is not sufficient evidence of implementing the State design pattern. The eventual implementation must encapsulate state-specific behavior.

## **F.3 Patterns not recommended at this stage**

| Pattern          | Reason                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| Singleton        | NestJS can already manage provider lifetimes; adding explicit Singletons is unnecessary.          |
| Abstract Factory | A simpler adapter factory is sufficient unless families of dependent products become necessary.   |
| Decorator        | Fee strategies and configurable promotion logic currently cover the requirements.                 |
| Command          | Could be useful for durable retry jobs but is not necessary to satisfy the minimum pattern count. |
| Builder          | No sufficiently complex construction problem has been identified.                                 |

The objective is to justify patterns based on requirements, not maximize the number of patterns.

The six proposed patterns are an initial design commitment for review. Phase 2 must provide the implementation and refactoring evidence required by the brief.

# **G. Database Foundation**

## **G.1 Database design principles**

PostgreSQL is the approved relational database.

The schema must support:

- Ledger-based accounting.
- Exact-decimal financial values.
- Atomic financial operations.
- Idempotent payment requests and callbacks.
- Concurrent transactions without negative balances.
- Complete payment history.
- Financial and administrative auditability.
- Durable retry and reconciliation information.
- Historical pricing and configuration information.

## **G.2 Proposed relational tables**

The following 21 candidate tables have identifiable responsibilities. Some can be simplified or merged following team review, provided their required behavior is preserved.

| #  | Table                          | Purpose                                                           | Owning module         |
| -- | ------------------------------ | ----------------------------------------------------------------- | --------------------- |
| 1  | `users`                        | Accounts, roles, verification and blocking information.           | Accounts and Wallet   |
| 2  | `wallets`                      | Wallet identity, owner and currency.                              | Accounts and Wallet   |
| 3  | `ledger_entries`               | Immutable financial movements.                                    | Accounts and Wallet   |
| 4  | `wallet_topups`                | Simulated card and agent cash transactions.                       | Accounts and Wallet   |
| 5  | `fund_holds`                   | Track reserved funds for individual payments.                     | Accounts and Wallet   |
| 6  | `service_categories`           | Electricity, water, mobile and internet categories.               | Biller Catalog        |
| 7  | `billers`                      | Provider metadata, status and adapter configuration.              | Biller Catalog        |
| 8  | `biller_services`              | Available services, required fields and amount constraints.       | Biller Catalog        |
| 9  | `bill_inquiries`               | Bill inquiry and accepted-quote information.                      | Payment Processing    |
| 10 | `payments`                     | Payment identity, amounts, parties, reference and current status. | Payment Processing    |
| 11 | `payment_state_history`        | Historical payment states and transition reasons.                 | Payment Processing    |
| 12 | `payment_retries`              | Status-query scheduling and results.                              | Payment Processing    |
| 13 | `biller_callbacks`             | Callback correlation, deduplication and processing outcomes.      | Biller Integration    |
| 14 | `fee_rules`                    | Configurable fee strategies and values.                           | Fees and Commissions  |
| 15 | `promotions`                   | Biller-specific zero-fee periods.                                 | Fees and Commissions  |
| 16 | `limit_rules`                  | Configurable account and transaction limits.                      | Fraud Checks          |
| 17 | `notifications`                | Notification channels, delivery status and retry scheduling.      | Notifications         |
| 18 | `audit_logs`                   | Financial and administrative audit records.                       | Shared audit facility |
| 19 | `settlement_records`           | Imported and normalized biller settlement information.            | Reconciliation        |
| 20 | `reconciliation_reports`       | Daily reconciliation summaries.                                   | Reconciliation        |
| 21 | `reconciliation_discrepancies` | Missing or inconsistent payment results.                          | Reconciliation        |

**Proposed supporting table:** `outbox_events` for durable payment dispatch and asynchronous event publication.

If approved, this brings the proposed schema to 22 tables.

A separate `refund_requests` table is not included in the baseline because FR-27 remains unresolved.

## **G.3 Important table attributes and constraints**

| Table                          | Important keys and attributes                                                                                                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                        | PK id, unique identifier, role, verification_level, manual_blocked, blocked_until                                                                                                                     |
| `wallets`                      | PK id, FK owner_id, unique owner_id, currency                                                                                                                                                         |
| `ledger_entries`               | PK id, FK wallet_id, optional FK payment_id/topup_id, movement_type, amount, available_delta, held_delta, operation_key                                                                               |
| `wallet_topups`                | PK id, FK wallet_id, optional FK agent_id, method, amount, status, unique reference                                                                                                                   |
| `fund_holds`                   | PK id, unique FK payment_id, FK wallet_id, amount, status                                                                                                                                             |
| `service_categories`           | PK id, unique name, active                                                                                                                                                                            |
| `billers`                      | PK id, unique code, adapter_code, configuration, active                                                                                                                                               |
| `biller_services`              | PK id, FK biller_id, FK category_id, required_input_fields, min_amount, max_amount, active                                                                                                            |
| `bill_inquiries`               | PK id, FK customer_id, FK service_id, account_reference, bill_amount, fee, total_amount, expires_at                                                                                                   |
| `payments`                     | PK id, unique reference, FK customer_id, FK initiated_by_id, FK payer_wallet_id, optional FK agent_id, FK inquiry_id, FK service_id, amounts, status, idempotency_key, request_hash, biller_reference |
| `payment_state_history`        | PK id, FK payment_id, previous_state, new_state, reason, created_at                                                                                                                                   |
| `payment_retries`              | PK id, FK payment_id, attempt_number, scheduled_at, result                                                                                                                                            |
| `biller_callbacks`             | PK id, FK biller_id, optional FK payment_id, external_event_id, processing_result, received_at                                                                                                        |
| `fee_rules`                    | PK id, FK category_id, strategy_type, configuration_values, version                                                                                                                                   |
| `promotions`                   | PK id, FK biller_id, start_date, end_date, active                                                                                                                                                     |
| `limit_rules`                  | PK id, verification_level, daily_limit, minimum_amount, maximum_amount, version                                                                                                                       |
| `notifications`                | PK id, FK payment_id, FK recipient_id, channel, event_type, retry_count, status                                                                                                                       |
| `audit_logs`                   | PK id, optional FK actor_id, actor_type, action, reason, entity_reference, optional FK ledger_entry_id, timestamp                                                                                     |
| `settlement_records`           | PK id, FK biller_id, external_reference, amount, outcome, settlement_date                                                                                                                             |
| `reconciliation_reports`       | PK id, FK biller_id, report_date, generated_at                                                                                                                                                        |
| `reconciliation_discrepancies` | PK id, FK report_id, optional FK payment_id, optional FK settlement_record_id, discrepancy_type, review_status                                                                                        |
| `outbox_events` (proposed)     | PK id, event_type, aggregate_reference, payload, processing_status, available_at                                                                                                                      |

A discrepancy must reference at least the relevant payment or settlement record.

Configuration fields can use relational attributes or PostgreSQL JSONB where provider-specific configuration genuinely varies. Financial amounts and important foreign keys should not be hidden inside arbitrary JSON documents.

## **G.4 Ledger-based wallet accounting**

The wallet balance must be calculated from recorded ledger movements rather than maintained as an independently editable value.

The proposed ledger design records two signed amounts for each movement:

- `available_delta`
- `held_delta`

The balances are derived as:

\\[ AvailableBalance=\sum AvailableDelta \\]

\\[ HeldBalance=\sum HeldDelta \\]

\\[ TotalWalletBalance=AvailableBalance+HeldBalance \\]

### **Proposed ledger movement types**

| Movement                    | Available change | Held change |
| --------------------------- | ---------------- | ----------- |
| Wallet top-up               | +A               | 0           |
| Fund hold                   | −A               | +A          |
| Hold capture                | 0                | −A          |
| Hold release                | +A               | −A          |
| Agent commission credit     | +C               | 0           |
| Platform fee credit         | +F               | 0           |
| Platform commission expense | −C               | 0           |

A represents a financial amount, C represents commission and F represents the service fee.

The platform fee and commission expense movements assume a proposed internal platform accounting wallet or ledger account. Such an account would not be a customer-facing wallet and would require an explicit ownership/type rule in the final schema.

This records the platform's gross fee revenue and commission expense. Biller principal is recorded in payment and capture records for reconciliation. A full general accounting system and real-world bank settlement are not required by the brief.

**Proposed simplification:** Use one append-only movement ledger rather than building an unnecessarily complex banking-grade accounting platform.

## **G.5 Monetary precision**

PostgreSQL should store monetary amounts using an exact-decimal type, provisionally `NUMERIC(18,2)` for posted EGP amounts.

| Component                                 | Proposed representation                                             |
| ----------------------------------------- | ------------------------------------------------------------------- |
| Bill amounts                              | Exact decimal                                                       |
| Wallet balances                           | Sum of exact-decimal ledger amounts                                 |
| Service fees                              | Exact decimal                                                       |
| Commissions                               | Exact decimal                                                       |
| Percentages and intermediate calculations | Sufficient exact-decimal precision before rounding                  |
| JavaScript application logic              | Exact-decimal arithmetic library or equivalent exact representation |
| API monetary values                       | Decimal strings recommended                                         |

The final rounding mode for percentage fees and commissions requires approval.

For example, the 1.5% mobile fee may produce a value with more than two decimal places. The system must apply one consistent monetary rounding policy rather than allowing different modules to round differently.

## **G.6 Idempotency**

Idempotency must be enforced at multiple levels.

| Level             | Proposed protection                                                               |
| ----------------- | --------------------------------------------------------------------------------- |
| Payment request   | Unique constraint on initiating actor and idempotency key.                        |
| Request contents  | Store canonical request fingerprint to detect conflicting key reuse.              |
| Biller submission | Use a stable unique PayLink payment reference.                                    |
| Fund hold         | Unique payment_id in fund_holds.                                                  |
| Ledger operation  | Unique financial operation key preventing repeated movements.                     |
| Biller callback   | Deduplicate by biller and external event identifier or an agreed equivalent.      |
| Notification      | Prevent duplicate notification creation for the same payment outcome and channel. |

For repeated payment requests:

| Situation                              | Required behavior                            |
| -------------------------------------- | -------------------------------------------- |
| New key                                | Process normally.                            |
| Same key and same request              | Return the original payment identity/result. |
| Same key and different request         | Reject the conflict.                         |
| Concurrent requests with identical key | Create one payment and one financial effect. |

The exact API response semantics for an existing payment that remains in progress require clarification. Regardless of the chosen response representation, it must never create another payment.

### **Callback deduplication**

Callbacks require two protections:

1. External event deduplication.
2. Internal payment-state and financial-operation idempotency.

Even if TopUpNet sends a duplicate success message with a different callback event ID, PayLink must not charge the wallet or credit commission again.

Duplicate callback deliveries must also be logged. A unique callback processing record alone is not enough unless the duplicate delivery attempt is separately captured in the audit log or callback delivery history.

## **G.7 Concurrency safety**

Consider the following mandatory hard case:

### **Concurrent wallet reservation example**

Amounts include the applicable service fee. This illustrates the wallet-funds check only.

Starting available balance

**500.00 EGP**

Payment A total

**350 EGP**

Payment B total

**350 EGP**

Which payment acquires the wallet lock first?

Payment APayment B

Payment A

FundsHeld

Payment B

Rejected

Available: 150 EGPHeld: 350 EGP

Available balance never becomes negative.

Reset example

Without concurrency control, two requests could both read the same available balance before either one records its fund hold.

**Proposed concurrency approach:** PostgreSQL pessimistic row locking using a wallet record as the serialization point.

The required transaction behavior is:

1. Begin a short database transaction.
2. Enforce payment request uniqueness.
3. Lock the relevant account and paying wallet records in a consistent order.
4. Recalculate available funds from committed ledger entries.
5. Recheck applicable account limits and blocking conditions.
6. Create the hold, financial ledger entry and state-history record.
7. Commit the transaction.
8. Contact the external biller outside the database transaction.

All financial operations affecting the same wallet must follow the same locking convention. Otherwise, the protection can be bypassed by another operation.

Never hold a PostgreSQL transaction open while waiting for an external biller response.

Daily limits must also account for simultaneous qualifying payments; wallet locking alone is insufficient if several agents can initiate payments against the same customer's limit.

## **G.8 Transaction boundaries**

| Transaction               | Operations that must remain consistent                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Wallet top-up             | Successful top-up, wallet credit, ledger entry and audit record                                                      |
| Payment hold              | Fraud/limit validation, hold creation, ledger entry and FundsHeld state                                              |
| Payment completion        | State validation, hold capture, fee recording, commission credit, payment history, audit and completion event record |
| Failed-payment refund     | Hold release, ledger entry, Refunded state, payment history and audit                                                |
| Administrative update     | Valid configuration change and administrative audit record                                                           |
| Callback handling         | Deduplication, processing result and applicable payment outcome                                                      |
| Reconciliation resolution | Recorded evidence, authorized outcome processing and associated audit                                                |

If a financial transaction fails, the related changes must roll back together.

Notification delivery happens after the financial commit. Its failure does not reverse the transaction.

## **G.9 Auditability and historical records**

Every financial operation should record:

| Attribute                     | Purpose                                  |
| ----------------------------- | ---------------------------------------- |
| Actor ID or system actor      | Who initiated or performed the operation |
| Action                        | What happened                            |
| Reason                        | Why the operation occurred               |
| Timestamp                     | When the operation occurred              |
| Transaction/payment reference | Which financial activity it relates to   |
| Ledger entry reference        | Which monetary movement it supports      |

For administrative configuration updates, audit records should additionally preserve relevant old and new values.

Financial ledger entries, payment-state history and audit records should not be deleted when a user account or biller is disabled.

## **G.10 Payment history**

The `payments` table stores the current payment status.

The `payment_state_history` table stores historical transitions, including reasons and timestamps.

The `payment_retries` and `biller_callbacks` tables store events and external outcomes that do not necessarily cause a state transition.

Together, these records support FR-20 by allowing support staff to understand:

- When the payment started.
- When funds were held.
- When the biller was contacted.
- Whether timeouts or retries occurred.
- Whether callbacks were received.
- Why the payment completed, failed or remained Unknown.
- Whether held funds were captured or released.

# **H. Requirements Traceability**

## **H.1 Diagram identifiers**

The following abbreviations identify the six required design artifacts.

| ID | Diagram                                  |
| -- | ---------------------------------------- |
| UC | Use-case diagram                         |
| DC | Domain class diagram                     |
| PS | Pay-a-bill sequence diagram              |
| RS | Refund-a-failed-payment sequence diagram |
| ST | Payment state diagram                    |
| ER | Database entity-relationship diagram     |

## **H.2 Module identifiers**

| ID | Module                |
| -- | --------------------- |
| AW | Accounts and Wallet   |
| BC | Biller Catalog        |
| PP | Payment Processing    |
| BI | Biller Integration    |
| FC | Fees and Commissions  |
| NT | Notifications         |
| FD | Fraud Checks          |
| RC | Reconciliation        |
| AU | Shared audit facility |

AU represents a cross-cutting facility, not a ninth business module.

## **H.3 Complete functional requirements traceability matrix**

| Requirement | Description                                                          | Priority | Responsible modules      | Relevant diagrams     |
| ----------- | -------------------------------------------------------------------- | -------- | ------------------------ | --------------------- |
| FR-1        | Register customer with Basic verification                            | Must     | AW                       | UC, DC, ER            |
| FR-2        | Upgrade customer to Verified                                         | Should   | AW                       | UC, DC, ER            |
| FR-3        | View available/held balances and transaction history                 | Must     | AW                       | UC, DC, ER            |
| FR-4        | Simulated card or agent cash wallet funding                          | Must     | AW                       | UC, DC, ER            |
| FR-5        | Record every balance change in the ledger                            | Must     | AW, AU                   | DC, PS, RS, ER        |
| FR-6        | Manage billers and services                                          | Must     | BC                       | UC, DC, ER            |
| FR-7        | View billers and required input fields                               | Must     | BC                       | UC, DC, PS, ER        |
| FR-8        | Perform inquiry and display bill amount, fee and total               | Must     | PP, BC, BI, FC           | UC, DC, PS, ER        |
| FR-9        | Pay a bill using wallet funds                                        | Must     | PP, AW, BI               | UC, DC, PS, ST, ER    |
| FR-10       | Prevent duplicate payments with idempotency                          | Must     | PP                       | DC, PS, ER            |
| FR-11       | Enforce valid payment-state transitions                              | Must     | PP                       | DC, PS, RS, ST, ER    |
| FR-12       | Hold funds before contacting biller and release on confirmed failure | Must     | PP, AW                   | DC, PS, RS, ST, ER    |
| FR-13       | Mark timeouts Unknown and perform status queries                     | Must     | PP, BI, RC               | DC, PS, ST, ER        |
| FR-14       | Process TopUpNet asynchronous callbacks and ignore duplicates        | Must     | BI, PP                   | UC, DC, PS, ST, ER    |
| FR-15       | Support required billers with different protocols                    | Must     | BI, BC                   | UC, DC, PS, ER        |
| FR-16       | Apply fee rules and promotional fees                                 | Must     | FC                       | DC, PS, ER            |
| FR-17       | Agent-assisted payment and commission                                | Should   | PP, FC, AW               | UC, DC, PS, ER        |
| FR-18       | Enforce single-payment and daily limits                              | Must     | FD, PP                   | DC, PS, ST, ER        |
| FR-19       | Temporary blocking after excessive payment activity                  | Should   | FD, AW                   | DC, PS, ST, ER        |
| FR-20       | Search payments and retrieve full history                            | Must     | PP                       | UC, DC, ER            |
| FR-21       | Support blocks and unblocks accounts                                 | Should   | AW                       | UC, DC, ER            |
| FR-22       | Notify customers through SMS and push                                | Must     | NT                       | UC, DC, PS, RS, ER    |
| FR-23       | Retry failed notifications and mark Undelivered                      | Should   | NT                       | DC, PS, RS, ER        |
| FR-24       | Admin updates fees and limits without redeployment                   | Should   | FC, FD, AU               | UC, DC, ER            |
| FR-25       | Audit financial movements and administrative actions                 | Must     | AU, All relevant modules | DC, PS, RS, ER        |
| FR-26       | Generate daily settlement reconciliation reports                     | Should   | RC, BI, PP               | UC, DC, ST, ER        |
| FR-27       | Completed-payment refund request and support approval                | Could    | PP, AW — conditional     | UC, DC, ER — deferred |
| FR-28       | Daily administrative payment and financial summary                   | Could    | PP, FC, RC               | UC, DC, ER            |

**Coverage:** All 28 requirements are accounted for.

FR-27 is documented but deliberately excluded from the active payment lifecycle until its contradiction is resolved.

Not every functional requirement needs to appear in every diagram. For example, the payment state diagram should describe the payment lifecycle, not account registration, top-up status or notification delivery states.

## **H.4 Mandatory hard-case traceability**

The official brief §2.7 defines eight hard cases, each of which must eventually have an automated test.

| Hard case                                             | Expected behavior                                            | Design mechanism                                              | Relevant diagrams |
| ----------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------- | ----------------- |
| HC-1 Duplicate payment request                        | One payment and one charge                                   | Idempotency key, unique constraints and ledger operation keys | PS, DC, ER        |
| HC-2 ElectroCo responds after 12 seconds              | Unknown; funds remain held                                   | Timeout handling and lifecycle guards                         | PS, ST            |
| HC-3 AquaCo refuses payment                           | Failed followed by Refunded; clear customer notification     | Normalized refusal and automatic hold release                 | PS, RS, ST        |
| HC-4 Concurrent payments exceed available funds       | Only one qualifying payment succeeds; balance never negative | Wallet locking and transactional holds                        | PS, ST, ER        |
| HC-5 SMS provider unavailable                         | Payment still completes; notification retried                | Observer pattern and independent notification processing      | PS, DC, ER        |
| HC-6 Duplicate TopUpNet success callback              | Complete and charge once; log duplicate                      | Callback deduplication and state guards                       | PS, ST, ER        |
| HC-7 Settlement lists a payment locally marked Failed | Flag discrepancy for support; no forbidden state transition  | Reconciliation and audit records                              | DC, ST, ER        |
| HC-8 Add a new biller                                 | Only integration and configuration change                    | Adapter, Factory and BillerGateway                            | DC                |

This traceability should be preserved when the six diagrams are generated and reviewed.

# **I. Design Pack File Structure**

## **I.1 Proposed GitHub structure**

The following structure is approved by the current task and should be used without changing the existing requirements document.

**PayLink/**

**docs/**

requirements.md

Existing

**design/**

01-use-case.puml

02-domain-class.puml

03-pay-bill-sequence.puml

04-refund-sequence.puml

05-payment-state.puml

06-database-er.puml

README.md

prompt-log.md

Team deliverable

## **I.2 Responsibilities of each diagram**

| File                        | Required content                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-use-case.puml`          | External actors, PayLink boundary, user goals, mandatory functionality and clearly identified optional features.                                        |
| `02-domain-class.puml`      | Core domain classes, attributes, operations, relationships, multiplicities and important abstractions.                                                  |
| `03-pay-bill-sequence.puml` | Inquiry, fee calculation, confirmation, idempotency, fraud checks, fund hold, biller interaction, success, refusal, timeout and asynchronous callbacks. |
| `04-refund-sequence.puml`   | Confirmed failure, guarded hold release, ledger accounting, Refunded status, audit and customer notification.                                           |
| `05-payment-state.puml`     | Exactly eight official states, nine allowed transitions, correct triggering events and three final states.                                              |
| `06-database-er.puml`       | Relational entities, primary keys, foreign keys, cardinalities and important uniqueness constraints.                                                    |
| `README.md`                 | Architecture decisions, diagram descriptions, business rules, traceability, assumptions, unresolved decisions and rendering instructions.               |

The README can contain architectural explanations that do not naturally belong in any of the six required diagram types. A seventh architecture diagram is not necessary for the Phase 1 design pack.

## **I.3 Recommended diagram generation order**

The diagrams should be generated individually rather than in one large prompt.

| Order | Diagram             | Reason                                                          |
| ----- | ------------------- | --------------------------------------------------------------- |
| 1     | Use-case            | Establish system boundary and actors.                           |
| 2     | Payment state       | Establish the authoritative payment behavior.                   |
| 3     | Domain class        | Define the objects responsible for that behavior.               |
| 4     | Pay-a-bill sequence | Validate interactions using the established classes and states. |
| 5     | Refund sequence     | Validate confirmed-failure handling and ledger movements.       |
| 6     | Database ER         | Persist the agreed entities, relationships and invariants.      |
| 7     | README              | Document decisions and cross-diagram consistency.               |

This generation order intentionally differs from the filename numbering. Establishing the payment lifecycle early reduces the chance of invalid transitions appearing in the sequence and class diagrams.

## **I.4 Why PlantUML is appropriate**

PlantUML is the approved choice for all six artifacts.

Lab 5, page 1, describes PlantUML as closer to formal UML with more detailed options, while Mermaid is generally lighter and useful for Markdown-based documentation.

| Capability             | PlantUML suitability                                        |
| ---------------------- | ----------------------------------------------------------- |
| Use-case diagrams      | Native formal UML notation                                  |
| Class diagrams         | Detailed relationships, visibility and multiplicities       |
| Sequence diagrams      | Alternative, optional, loop and asynchronous interactions   |
| State diagrams         | Explicit transition labels, guards and final states         |
| ER diagrams            | Entity relationships, keys and cardinalities                |
| Version control        | Plain-text `.puml` source files                             |
| AI-assisted refinement | Individual source changes can be reviewed through Git diffs |

PlantUML provides a consistent notation across the full design pack without needing to maintain two diagram languages.

# **J. Open Design Decisions**

The following decisions require your review, team approval or instructor clarification before the final diagrams are generated.

## **J.1 High-priority decisions**

| ID    | Decision                       | My proposed resolution                                                                                                |
| ----- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| DD-01 | Completed-payment refunds      | Defer FR-27 financial processing. Preserve the official lifecycle.                                                    |
| DD-02 | Module architecture            | Approve the proposed eight modules.                                                                                   |
| DD-03 | User model                     | Use one UserAccount with role-based authorization.                                                                    |
| DD-04 | Agent-assisted payment funding | Initially propose payment from the customer's wallet with explicit customer authorization; confirm with team.         |
| DD-05 | Daily limit timezone           | Reset at midnight Africa/Cairo time.                                                                                  |
| DD-06 | Payment limit basis            | Propose using the total wallet deduction, including fees, for monetary limits; seek clarification.                    |
| DD-07 | Daily limit counted states     | Count qualifying in-flight reservations and completed payments; exclude rejected and definitively refunded payments.  |
| DD-08 | Velocity counting              | Count unique payment attempts, excluding idempotent replays. Reject the sixth attempt and apply the ten-minute block. |
| DD-09 | TopUpNet inquiry               | Treat mobile top-up inquiry as a quote based on phone number and requested amount, subject to contract approval.      |
| DD-10 | TopUpNet callback deadline     | Remain SentToBiller after accepted response; agree on a separate final-outcome deadline.                              |
| DD-11 | Unknown retry timing           | Use absolute offsets of 1, 5 and 15 minutes from entering Unknown.                                                    |
| DD-12 | Monetary rounding              | Use two-decimal posted EGP amounts, with exact-decimal intermediate calculations and an agreed rounding mode.         |

DD-06 through DD-08 are particularly important because they directly affect financial eligibility and concurrency.

## **J.2 Architecture and persistence decisions**

| ID    | Decision                | My proposed resolution                                                                                                                      |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| DD-13 | Ledger representation   | Signed available and held deltas in an immutable ledger.                                                                                    |
| DD-14 | Wallet concurrency      | PostgreSQL row locks and short atomic transactions.                                                                                         |
| DD-15 | Fund hold entity        | Maintain one explicit hold record per qualifying payment.                                                                                   |
| DD-16 | Idempotency scope       | Unique initiating actor and idempotency key; compare request fingerprint.                                                                   |
| DD-17 | Callback deduplication  | External event identifiers plus internal state and financial-operation guards.                                                              |
| DD-18 | Asynchronous processing | Internal events and durable PostgreSQL outbox/work records initially.                                                                       |
| DD-19 | Crash recovery          | Stable provider reference, durable dispatch records and safe status queries.                                                                |
| DD-20 | Platform accounting     | Internal platform ledger account for fee income and commission expense; finalize its schema and ownership separately from personal wallets. |
| DD-21 | Pricing snapshots       | Persist confirmed bill amount, fee, total, commission and applicable rule versions.                                                         |
| DD-22 | Schema size             | Review the 21 candidate tables and optional outbox table.                                                                                   |
| DD-23 | Design patterns         | Approve the six proposed patterns.                                                                                                          |
| DD-24 | Data ownership          | Modules own their tables and expose public interfaces instead of permitting uncontrolled cross-module writes.                               |

## **J.3 Additional business and integration decisions**

| ID    | Decision                           | My proposed resolution                                                                                                      |
| ----- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| DD-25 | Overlapping promotions             | Provisionally allow one active selected-biller promotion, following the brief conservatively.                               |
| DD-26 | Quote expiry                       | Configurable quote validity; obtain renewed customer confirmation if amount or fee changes.                                 |
| DD-27 | Verification approval              | Simplified simulated verification; agree on which authorized role approves it.                                              |
| DD-28 | Notification channels              | SMS and push mandatory; email supported as an additional capability.                                                        |
| DD-29 | Notification retry policy          | Apply three retries to all supported channels, pending confirmation.                                                        |
| DD-30 | Settlement evidence                | Only authoritative, complete settlement information may establish non-payment for an Unknown payment.                       |
| DD-31 | NetCo                              | Exclude from required implementation while preserving the internet fee strategy and extensibility.                          |
| DD-32 | Manual and automatic blocks        | Maintain separate blocking information.                                                                                     |
| DD-33 | Mock biller contracts              | Define exact fields, error codes, callback authentication and status-query behavior.                                        |
| DD-34 | Performance measurement            | Define accepted versus completed throughput, workload mix and test environment.                                             |
| DD-35 | Dispatch failure from FundsHeld    | Obtain clarification on recovery when a request definitively cannot be sent; do not invent a state transition.              |
| DD-36 | Operational permissions            | Consolidate support, operations and finance capabilities under clearly authorized roles unless separate roles are required. |
| DD-37 | Inquiry reuse and partial payments | Approve the proposed single-use quote policy and clarify whether billers allow partial payment.                             |
| DD-38 | Reporting semantics                | Define reporting timezone, gross/net fees, and whether Refunded payments count as failed payments in daily totals.          |

These recommendations are not automatically approved simply because they appear in this proposal.

Where a decision changes externally observable behavior beyond the original brief, the team should seek instructor clarification rather than silently treating the proposed behavior as mandatory.

# **K. AI-Assisted Design and Verification Methodology**

Although not a separate required diagram, the review process is important for the Phase 1 grading criteria.

## **K.1 Alignment with the labs**

| Lab                        | Methodology                                                                                        | Application in this design                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Lab 1 — OOP & UML Revision | Identify meaningful classes, relationships, multiplicities and interaction order.                  | Sections D and E establish these before diagram generation.                          |
| Lab 2 — Prompt Engineering | Role, task, input, constraints and expected output; decompose complex work and refine iteratively. | Your initial prompt defines the design foundation as an independent reviewable task. |
| Lab 5 — Augmented Design   | Generate diagram-as-code, render, inspect and correct errors.                                      | The six diagrams will be generated individually from the approved foundation.        |

Lab 2 §§5–6 specifically emphasizes reviewing AI output for correctness, completeness, consistency, simplicity, traceability and testability.

Lab 5 §§3–4 emphasizes explicit relationships, multiplicities and event ordering in prompts and requires reviewing the resulting diagrams rather than accepting the first AI response.

## **K.2 Cross-diagram consistency checklist**

### **Design Pack review checklist**

0/15 reviewed

**Requirements coverage**

All 28 FRs remain traceable, including deferred FR-27.

**Actor correctness**

Only external users and systems appear as use-case actors.

**Lifecycle correctness**

Exactly eight states and nine permitted transitions.

**Rejected payment**

Initiated → Rejected is included.

**Final-state safety**

Completed, Rejected and Refunded remain final.

**Refund correctness**

Failed payments release funds; Unknown payments do not.

**Asynchronous correctness**

TopUpNet acceptance does not mean completion.

**Idempotency**

Duplicate requests and callbacks have no duplicate financial effects.

**Ledger accounting**

Every balance movement is recorded and auditable.

**Concurrency**

Financial checks and holds are atomic.

**Class relationships**

Relationship types and multiplicities match business meaning.

**Sequence consistency**

Participants and operations correspond to the agreed domain and module design.

**Database consistency**

Foreign keys, cardinalities and uniqueness constraints support the domain.

**Architecture independence**

Domain logic does not depend on REST, XML, SQL or NestJS infrastructure details.

**Submission format**

Six editable PlantUML files render successfully and are included in the tagged repository.

## **K.3 Prompt-log requirements**

The official brief requires a minimum of five Phase 1 prompt-log entries, including two cases in which the first AI response was wrong and an improved prompt corrected it.

This initial design proposal can form one genuine prompt-log entry, but it has not yet been accepted or corrected by you.

The appropriate evaluation process is to review the actual proposed decisions, identify substantive design errors or mismatches, and then issue a focused correction prompt.

No artificial mistakes or fabricated correction history should be introduced merely to satisfy the grading requirement.

# **L. Proposed Foundation Summary**

Business modules

# **8**

Minimum required: 6

Relational tables

# **21 + 1**

Candidate tables and optional outbox

Candidate REST endpoints

# **28**

Minimum required: 20

Design patterns

# **6**

Minimum required: 5

Payment states

# **8**

Exactly as specified

Payment transitions

# **9**

No additional transitions

Functional requirements traced

# **28/28**

FR-27 financial processing deferred

Non-functional requirements

# **6/6**

Targets and verification plans

## **Final assessment**

The proposed design foundation is suitable for an undergraduate software design and architecture project. It follows the agreed modular monolith and hexagonal direction while addressing the required financial safety, extensibility and asynchronous processing constraints.

The most important issues requiring review are agent payment funding, limit calculations, TopUpNet callback behavior, crash recovery, platform accounting and the completed-payment refund contradiction.

The proposed modules, classes, database schema, API routes and patterns are architectural recommendations, not yet approved implementation specifications. No tests or performance measurements have been executed.

All six requested source documents were accessible and reviewed. The uploaded official brief had the filename suffix `(3)` rather than `(2)`; the analysis uses the uploaded version.

**Current status: Awaiting human review of the design foundation.**

No PlantUML diagrams, backend implementation code, requirements modifications or GitHub repository changes have been generated. The design process stops here, as requested.
~~~~

</details>

## 4. Design foundation revision 2

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design / Architecture
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Revised the foundation to support SMS, email and push through application-level notification responsibilities; replaced the artificial platform wallet with `PaymentFinancialRecord`; separated payment participants and request identity; retained unresolved NFR measurement and refund policies; normalized refusal reasons.
- **Verdict** Accepted as the working design baseline after AI-assisted review. The six issues in [Entry 3](#3-design-foundation) were addressed. Acceptance was conceptual, not an implementation or testing result.
- **Associated files** Design Foundation Revision 2 (conversation); all six subsequent `docs/design/*.puml` files.
- **Correction of** [Entry 3](#3-design-foundation).

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**



I have reviewed your initial PayLink Phase 1 design foundation against the official student brief, requirements.md, team alignment document, and the UML and prompt engineering guidelines in Labs 1, 2, and 5.



Although the overall architectural direction is suitable, I identified several mistakes and inconsistencies that need correction before generating the diagrams.



**2. Task**



Revise the previous design foundation by correcting the specific issues identified below. Maintain consistency between the requirements, architecture, domain model, database model, and payment lifecycle.



**3. Input and Identified Issues**



Issue 1 — Incorrect notification scope:



Your proposed architecture and adapter model treat email notifications as optional. However, Section 3.1 of the official student brief explicitly includes SMS, email, push messages, retries, and message templates in the Notifications module.



FR-22 specifically requires SMS and push notifications on payment completion and failure.



Correct the notification design to support all three channels and message templates. Distinguish required module capabilities from the specific channels used for payment outcome notifications. Preserve the three-retry rule and clarify any remaining ambiguity.



Issue 2 — Inconsistent platform fee accounting:



You proposed platform fee credits and commission expenses through an internal platform wallet or ledger account. However, your proposed wallets table requires a user owner, and your domain model does not represent the platform accounting account.



Section 2.2 of the official brief requires PayLink to record its fee income and applicable agent commission upon successful payment.



Revise the domain and database foundation to provide a consistent, minimal representation of platform fee income and commission expenses. Do not introduce a fake customer account simply to satisfy a foreign key. Avoid unnecessary banking-grade accounting complexity.



Issue 3 — Inconsistent domain and database models:



Your Payment domain class omits several important concepts represented in the proposed payments table, including the initiating actor, inquiry reference, idempotency key, and request fingerprint.



Review the Payment class, supporting entities, and database tables. Either represent these concepts in the relevant domain or application model or explicitly justify why they belong only to the persistence or infrastructure layer.



Ensure that relationships, identifiers, optional references, and multiplicities are consistent.



Issue 4 — Non-functional requirement measurement:



Section 3.3 states that at least six NFRs must be chosen and measured in Phase 1, while Section 4 describes Phase 1 as requiring measurable NFRs and a minimal application skeleton.



Your response treats measurement as entirely deferred until Phase 2.



Explicitly identify this discrepancy as requiring instructor clarification. Separate design targets, measurement methods, any evidence that can realistically be obtained in Phase 1, and measurements requiring the Phase 2 implementation.



Do not fabricate results.



Issue 5 — Completed-payment refund requests:



FR-27 is a Could requirement. The completed-payment refund execution mechanism remains unresolved because Completed is a final payment state.



However, requirements.md separately describes recording refund requests and allowing authorized support employees to approve or reject them.



Do not automatically exclude the entire refund-request feature solely because its financial execution is unresolved. Propose a minimal optional RefundRequest entity and request-review workflow, clearly marked as provisional and requiring team approval.



Do not introduce a Completed-to-Refunded transition or execute a financial refund for a completed payment.



Keep the required refund-a-failed-payment sequence entirely separate from FR-27.



Issue 6 — Failure reason:



Hard case 3 in Section 2.7 requires the customer to receive an SMS with a clear reason when AquaCo refuses a payment.



Ensure that the normalized biller outcome, payment history, and notification design preserve an appropriate customer-facing refusal reason.



**4. Constraints**



Preserve the following working design choices:

- NestJS with JavaScript, PostgreSQL, and a modular monolith following hexagonal architecture principles.
- The eight proposed business modules.
- The six proposed design patterns: Adapter, Factory, Strategy, State, Chain of Responsibility, and Observer.
- All 28 functional requirements and their original priorities.
- The eight official payment states, nine allowed transitions, and three final states.
- Immutable ledger entries and exact-decimal financial calculations.
- Atomic financial operations, PostgreSQL row locking, idempotency, and one hold per qualifying payment.
- No automatic refund of an Unknown payment.
- No duplicate financial operations from repeated requests or callbacks.
- TopUpNet acceptance is not final success.
- Simulated wallet funding only.
- No mandatory NetCo integration.
- PlantUML for all six diagrams.

Unresolved business rules must remain documented as assumptions or questions rather than being presented as approved requirements.



Do not modify requirements.md, generate implementation code, create diagrams, or make repository changes yet.



**5. Expected Output**



Return only the following:

1. A correction table containing each identified issue, whether you agree with the critique, the supporting document section or requirement, and the corrected design decision.
2. The revised notification architecture and relevant domain classes.
3. The revised financial accounting model and affected database tables.
4. The corrected domain-to-database relationships and important multiplicities.
5. The provisional FR-27 refund-request design and its separation from failed-payment refunds.
6. The revised Phase 1 NFR measurement interpretation.
7. Updated requirement traceability for affected functional requirements.
8. A concise consolidated design baseline to be used consistently when generating the six diagrams.
9. Remaining unresolved decisions requiring team or instructor clarification.

Do not repeat unaffected sections of your original response.



Treat these corrections as a genuine human review of your initial AI-generated design, following the iterative prompt refinement methodology taught in Lab 2.



Stop after providing the corrected design foundation and wait for my review before generating the first PlantUML diagram.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
# **PayLink — Revised Phase 1 Design Foundation**

Revision 2 — Pending approval

Human-reviewed AI-assisted design

## **1. Correction table**

I agree with all six identified issues. The initial architectural direction remains suitable, but the affected parts require correction before diagram generation.

This revision follows Lab 2 §§5.5–6: targeted prompt refinement and verification against correctness, completeness, consistency, simplicity, traceability and testability.&#x20;

Lab 2(1).pdf



| Issue                                | Verdict | Supporting requirement                                             | Corrected design decision                                                                                                                                                              |
| ------------------------------------ | ------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Notification scope                | Agree   | Brief §3.1, §2.6, FR-22, FR-23                                     | Support SMS, email and push, including message templates and retry mechanisms. SMS and push are specifically mandatory for payment completion and failure.                             |
| 2. Platform fee accounting           | Agree   | Brief §2.2, §2.6, FR-5, FR-17, FR-25, FR-28                        | Replace the proposed platform wallet with a dedicated, immutable payment financial record representing fee income and commission expense.                                              |
| 3. Domain/database inconsistency     | Agree   | FR-8, FR-10, FR-17; Lab 1 relationship and multiplicity guidelines | Add missing business references to Payment and explicitly identify idempotency metadata as application-level information. Align domain attributes, database columns and relationships. |
| 4. NFR measurement                   | Agree   | Brief §3.3 versus §4                                               | Identify the discrepancy requiring instructor clarification. Separate targets, Phase 1 evidence and full implementation measurements.                                                  |
| 5. Completed-payment refund requests | Agree   | FR-27; requirements.md §6 and §9; Brief §2.5                       | Introduce a provisional RefundRequest entity and support-review workflow without executing financial refunds or changing Completed payments.                                           |
| 6. Failure reason                    | Agree   | Brief §2.7, hard case 3; FR-15, FR-20, FR-22                       | Preserve normalized customer-facing refusal reasons throughout integration, payment history and notification generation.                                                               |

**Revision status:** The six critiques are accepted. The corrected technical designs below remain proposals requiring your approval. None of the previously unresolved business decisions is silently considered approved.

## **2. Revised notification architecture and domain classes**

### **2.1 Required notification capabilities**

The initial design incorrectly treated email as optional at the module-capability level.

The official brief §3.1 explicitly includes SMS, email, push, retries and message templates in the Notifications module. However, FR-22 specifically requires SMS and push for payment completion and failure.&#x20;

PayLink Year Work Project - Student Brief(3).pdf

requirements(1).md



The corrected distinction is:

| Capability                            | Classification                                               |
| ------------------------------------- | ------------------------------------------------------------ |
| SMS delivery support                  | Required module capability                                   |
| Email delivery support                | Required module capability                                   |
| Push notification support             | Required module capability                                   |
| Message templates                     | Required module capability                                   |
| SMS on payment completion             | Must — FR-22                                                 |
| Push on payment completion            | Must — FR-22                                                 |
| SMS on confirmed payment failure      | Must — FR-22                                                 |
| Push on confirmed payment failure     | Must — FR-22                                                 |
| Email on every payment outcome        | Not explicitly required                                      |
| Notification retry mechanism          | Should — FR-23; also relevant to mandatory hard-case testing |
| Three retries followed by Undelivered | Required behavior when retries are implemented               |
| Production notification providers     | Out of scope; mock adapters are sufficient                   |

Email must therefore be supported, but the circumstances under which email notifications are generated remain configurable or subject to team approval.

### **2.2 Revised Notifications module**

| Component                    | Responsibility                                                               |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `NotificationService`        | Coordinate notification creation, scheduling, delivery and retry processing. |
| `Notification`               | Represent an individual notification and its delivery lifecycle.             |
| `NotificationTemplate`       | Define reusable, channel-specific message content.                           |
| `NotificationGateway`        | Provide a normalized outbound delivery contract.                             |
| `SmsAdapter`                 | Implement simulated SMS delivery.                                            |
| `EmailAdapter`               | Implement simulated email delivery.                                          |
| `PushAdapter`                | Implement simulated push delivery.                                           |
| `NotificationRepository`     | Persist and retrieve notification records.                                   |
| `NotificationRetryScheduler` | Schedule unsuccessful notifications for another delivery attempt.            |

All three adapters implement the `NotificationGateway` contract.

Message templates can initially be configuration-based rather than stored in a separate database table. The brief requires template support, but does not require administrators to edit templates dynamically.

This avoids adding unnecessary database entities.

### **2.3 Revised Notification entity**

| Attribute          | Purpose                                      |
| ------------------ | -------------------------------------------- |
| `id`               | Unique notification identifier               |
| `paymentId`        | Associated payment                           |
| `recipientId`      | Intended customer                            |
| `eventType`        | PaymentCompleted or PaymentFailed            |
| `channel`          | SMS, Email or Push                           |
| `templateKey`      | Template used to generate the message        |
| `messageContent`   | Rendered message content                     |
| `status`           | Current delivery status                      |
| `retryCount`       | Number of retries already attempted          |
| `nextRetryAt`      | Scheduled retry time, if applicable          |
| `lastErrorCode`    | Most recent delivery failure code            |
| `lastErrorMessage` | Diagnostic delivery failure information      |
| `createdAt`        | Creation timestamp                           |
| `deliveredAt`      | Successful delivery timestamp, if applicable |

**Proposed operations:** `markDelivered()`, `recordFailure()`, `scheduleRetry()`, `markUndelivered()` and `canRetry()`.

Proposed notification statuses:

| Status      | Meaning                                      |
| ----------- | -------------------------------------------- |
| Pending     | Awaiting initial delivery or another attempt |
| Delivered   | Delivery adapter reports success             |
| Undelivered | Delivery failed after all permitted retries  |

These are notification statuses, not additional payment states.

### **2.4 NotificationTemplate model**

| Attribute      | Purpose                                     |
| -------------- | ------------------------------------------- |
| `key`          | Unique template identifier                  |
| `channel`      | Applicable notification channel             |
| `eventType`    | Event for which the template is used        |
| `subject`      | Optional subject for channels such as email |
| `bodyTemplate` | Message containing supported placeholders   |

The template's principal operation is `render(context)`.

Suggested templates include payment completion and payment failure templates for all three channels. Failure templates must accept a customer-facing reason.

A Notification uses exactly one template when generated. Its rendered content is retained so that a subsequent retry does not unexpectedly change the original message.

### **2.5 Observer pattern and delivery flow**

The existing Observer pattern remains appropriate.

1. Payment Processing commits a confirmed Completed or Failed outcome and a durable event record.
2. Notifications consumes the committed outcome event.
3. NotificationService creates the required SMS and push records, using their respective templates.
4. The appropriate notification adapters attempt delivery independently.
5. Unsuccessful deliveries are scheduled for retry.
6. After three unsuccessful retries, the affected notification is marked Undelivered.

A failure in one channel must not prevent delivery through another channel.

The initial attempt is separate from the three retries, giving a maximum of four delivery attempts under the proposed interpretation.

Duplicate outcome events must not create duplicate notification records. The proposed uniqueness constraint is the combination of payment, recipient, event type and channel.

### **2.6 Payment outcome notification rules**

| Payment event                | Notification behavior                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Payment reaches Completed    | Generate SMS and push success notifications.                                                                   |
| Payment reaches Failed       | Generate SMS and push failure notifications with the appropriate reason.                                       |
| Payment reaches Refunded     | Do not generate a second failure notification; an additional refund confirmation is optional pending approval. |
| Payment remains Unknown      | Do not send definitive success or failure notifications.                                                       |
| Payment reaches Rejected     | Return the rejection reason to the requester; additional notification is not explicitly required by FR-22.     |
| Duplicate biller callback    | Do not create duplicate payment outcome notifications.                                                         |
| Notification provider outage | Preserve the payment result and retry the affected notification.                                               |

If failure notification delivery occurs before the hold release has committed, the message must not claim that funds have already been returned.

### **2.7 Preserving the biller refusal reason**

Hard case 3 explicitly requires an SMS containing a clear reason when AquaCo refuses a payment.&#x20;

PayLink Year Work Project - Student Brief(3).pdf



The normalized `BillerOutcome` value object must therefore be expanded.

| Attribute           | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `outcomeType`       | Confirmed, Refused, Accepted or Indeterminate       |
| `billerReference`   | External payment reference, when available          |
| `providerErrorCode` | Original provider-specific error code, if available |
| `reasonCode`        | Normalized PayLink reason identifier                |
| `customerMessage`   | Safe, understandable customer-facing explanation    |
| `occurredAt`        | Outcome timestamp                                   |

The raw provider error code is retained for authorized investigation. Payment Processing and Notifications use the normalized reason rather than interpreting AquaCo's XML error format.

For example, the following mappings are illustrative design proposals, not confirmed AquaCo API codes.

| Provider response                                     | Normalized reason     | Customer-facing message                                                          |
| ----------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------- |
| AquaCo refuses an amount above the bill               | `AMOUNT_EXCEEDS_BILL` | Your payment was declined because the amount exceeds the outstanding water bill. |
| Definitive provider refusal without a recognized code | `BILLER_REFUSED`      | The bill provider declined your payment.                                         |
| Request times out                                     | `OUTCOME_UNKNOWN`     | Your payment is still being processed.                                           |

The timeout message is a processing update, not a final failure notification.

The normalized refusal reason must be preserved in:

| Location            | Responsibility                                                |
| ------------------- | ------------------------------------------------------------- |
| BillerOutcome       | Transfer normalized outcome information from Integration.     |
| Payment             | Store the latest confirmed failure reason, if applicable.     |
| PaymentStateChange  | Preserve the reason associated with the transition to Failed. |
| PaymentFailed event | Carry the safe customer-facing reason to Notifications.       |
| Notification        | Store the rendered message containing the reason.             |
| AuditRecord         | Preserve relevant evidence for investigation.                 |

**Remaining ambiguity:** The brief §2.6 explicitly mentions retries for SMS and email, while FR-23 in requirements.md includes SMS, email and push. Applying the same three-retry policy to all three channels is recommended and consistent with the working acceptance criteria; retry intervals and delivery acknowledgement semantics remain unresolved.

## **3. Revised financial accounting model and affected database tables**

### **3.1 Problem with the previous model**

The initial design proposed crediting fee income and recording commission expenses through an internal platform wallet.

However, the Wallet entity and `wallets` table required a user owner. PayLink itself was not represented as a valid wallet owner.

Creating a fictitious customer account to accommodate platform revenue would introduce an incorrect domain relationship and unnecessary authorization concerns.

**Corrected proposal:** Maintain two separate but transactionally consistent financial representations.

| Financial representation | Responsibility                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| Wallet ledger            | Record every movement affecting customer and agent wallet balances.                                 |
| Payment financial record | Record PayLink's earned service fee and applicable agent commission expense for completed payments. |

This satisfies the financial recording requirement in the official brief §2.2 without introducing a full banking or general-ledger accounting system.&#x20;

PayLink Year Work Project - Student Brief(3).pdf



### **3.2 Revised financial entities**

| Entity                         | Responsibility                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `Wallet`                       | Represents a customer or agent wallet.                                                |
| `LedgerEntry`                  | Immutable record of an available or held balance movement.                            |
| `FundHold`                     | Tracks money reserved for a particular payment.                                       |
| `Payment`                      | Maintains the confirmed payment amounts, applicable commission and lifecycle.         |
| `PaymentFinancialRecord` — new | Records realized platform fee income and commission expense when a payment completes. |

No `PlatformWallet`, artificial user account, company wallet owner or separate banking-account hierarchy is necessary.

### **3.3 PaymentFinancialRecord entity**

| Attribute                 | Purpose                                                           |
| ------------------------- | ----------------------------------------------------------------- |
| `id`                      | Unique financial record identifier                                |
| `paymentId`               | Associated completed payment                                      |
| `grossFeeIncome`          | Full service fee earned                                           |
| `commissionExpense`       | Agent commission actually credited                                |
| `commissionLedgerEntryId` | Reference to the corresponding agent-wallet credit, if applicable |
| `recordedAt`              | Financial recognition timestamp                                   |

Net fee income is derived rather than independently stored.

\\[ \text{Net Fee Income}=\text{Gross Fee Income}-\text{Commission Expense} \\]

Business invariants:

- A payment can produce at most one PaymentFinancialRecord.
- Only a Completed payment produces a financial record.
- Gross fee income equals the confirmed payment's service fee.
- Commission expense equals the commission credited to the agent wallet.
- Commission expense is zero when no commission is payable.
- Positive commission expense requires a matching agent-wallet ledger entry.
- Once recorded, the financial record is immutable.

The distinction between quoted and realized amounts is important. Payment may contain fee and commission snapshots before completion, but those amounts are not recognized as earned income or paid commission until completion.

### **3.4 Corrected wallet ledger movement types**

The original platform fee and platform commission expense movement types are removed from the customer/agent wallet ledger.

| Movement type           | Available balance change | Held balance change |
| ----------------------- | ------------------------ | ------------------- |
| Wallet top-up           | +Amount                  | 0                   |
| Fund hold               | −Amount                  | +Amount             |
| Hold capture            | 0                        | −Amount             |
| Hold release            | +Amount                  | −Amount             |
| Agent commission credit | +Commission              | 0                   |

Platform fee income and commission expenses are now recorded through PaymentFinancialRecord.

All wallet balance changes continue to produce immutable ledger entries, preserving FR-5 and FR-12.

### **3.5 Financial accounting example**

Consider an agent-assisted electricity payment:

Electricity bill

# **350.00 EGP**

Service fee

# **2.50 EGP**

Total held and captured

# **352.50 EGP**

Agent commission — 40%

# **1.00 EGP**

**Distribution of the completed payment**

Biller principal

**350.00 EGP**

PayLink net fee income

**1.50 EGP**

Agent commission

**1.00 EGP**

**Service fee breakdown**

60%

40%

PayLink earns EGP 2.50 in gross fees, pays EGP 1.00 in commission and retains EGP 1.50 in net fee income.

The resulting records are:

| Record                                  | Financial effect                                            |
| --------------------------------------- | ----------------------------------------------------------- |
| Payer wallet ledger — Hold              | Available −352.50; Held +352.50                             |
| Payer wallet ledger — Capture           | Held −352.50                                                |
| Agent wallet ledger — Commission credit | Available +1.00                                             |
| PaymentFinancialRecord                  | Gross fee income 2.50; commission expense 1.00              |
| Payment                                 | Bill amount 350.00; fee 2.50; total 352.50; commission 1.00 |

All amounts are in EGP.

The biller principal remains recorded on the Payment for reconciliation purposes. No real bank settlement or external transfer of funds is introduced.

### **3.6 Atomic completion transaction**

When a biller definitively confirms success, the following operations must occur within one protected PostgreSQL transaction:

1. Lock the relevant payment, hold and affected wallet records using a consistent locking order.
2. Validate the permitted transition to Completed.
3. Capture the existing held funds exactly once.
4. Append the payer-wallet capture ledger entry.
5. Credit the agent commission, when applicable, and append its ledger entry.
6. Create the immutable PaymentFinancialRecord.
7. Record the Completed state and payment history.
8. Record financial audit information.
9. Persist the payment completion event for asynchronous processing.
10. Commit the transaction.

If any required financial operation fails, all changes within that transaction roll back.

Notifications are delivered after the commit.

Duplicate requests, duplicate callbacks or repeated completion processing must not create additional financial records, captures or commission credits.

### **3.7 Affected database tables**

| Table                             | Revised attributes or constraints                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `wallets`                         | Retain a mandatory user owner and unique `owner_id`. No platform wallet.                                                                   |
| `ledger_entries`                  | Retain immutable wallet-specific movements. Remove platform fee and platform expense movement types.                                       |
| `payments`                        | Retain bill amount, service fee, total amount and calculated commission snapshots.                                                         |
| `payment_financial_records` — new | PK `id`; unique FK `payment_id`; `gross_fee_income`; `commission_expense`; optional unique FK `commission_ledger_entry_id`; `recorded_at`. |
| `audit_logs`                      | Support direct references to wallet ledger entries and payment financial records.                                                          |
| `fund_holds`                      | Preserve unique `payment_id` and capture/release exclusivity.                                                                              |

The fee recognition and commission expense must be auditable, even though they are represented in a single financial record. Audit records should identify the specific action, amount, reason, actor and timestamp.

### **3.8 Financial reporting**

FR-28 can now be supported directly by the proposed financial records.

| Reporting metric    | Source                                        |
| ------------------- | --------------------------------------------- |
| Total payments      | Payments                                      |
| Gross fees earned   | Sum of gross fee income                       |
| Commissions paid    | Sum of commission expenses                    |
| Net fee income      | Gross fee income minus commission expense     |
| Failures per biller | Payment history and associated biller service |

The final reporting timezone and definition of failure counts remain unresolved.

## **4. Corrected domain-to-database relationships**

### **4.1 Revised Payment domain entity**

The original Payment entity omitted important references that were present in the relational model.

The corrected Payment entity contains the following business information.

| Attribute           | Type or meaning                                     | Required?                          |
| ------------------- | --------------------------------------------------- | ---------------------------------- |
| `id`                | Internal payment identifier                         | Yes                                |
| `reference`         | Unique public payment reference                     | Yes                                |
| `customerId`        | Customer receiving the service                      | Yes                                |
| `initiatedById`     | User who initiated the payment                      | Yes                                |
| `payerWalletId`     | Wallet providing funds                              | Yes                                |
| `agentId`           | Agent participating in the payment                  | Conditional                        |
| `inquiryId`         | Associated bill inquiry or quote                    | Yes, under proposed quote workflow |
| `serviceId`         | Selected biller service                             | Yes                                |
| `billAmount`        | Exact-decimal principal amount                      | Yes                                |
| `serviceFee`        | Confirmed service fee                               | Yes                                |
| `totalAmount`       | Bill amount plus fee                                | Yes                                |
| `commissionAmount`  | Calculated agent commission; zero when inapplicable | Yes                                |
| `feeRuleVersion`    | Applied pricing configuration version               | Yes, proposed                      |
| `promotionId`       | Applied promotion, if applicable                    | No                                 |
| `status`            | One of the eight official payment states            | Yes                                |
| `billerReference`   | External provider reference, if supplied            | No                                 |
| `failureReasonCode` | Normalized confirmed failure reason                 | Conditional                        |
| `failureMessage`    | Safe customer-facing failure explanation            | Conditional                        |
| `createdAt`         | Payment creation timestamp                          | Yes                                |
| `completedAt`       | Successful completion timestamp                     | Conditional                        |

Important operations remain:

`holdFunds()`, `markSent()`, `complete()`, `fail()`, `markUnknown()`, `reject()` and `refund()`.

These operations govern legal payment-state behavior. The application service coordinates their associated database transactions and wallet movements.

The `refund()` operation specifically represents Failed → Refunded. It cannot execute a refund for a Completed payment.

### **4.2 Distinction between customer, initiator and payer**

| Concept          | Meaning                                                 |
| ---------------- | ------------------------------------------------------- |
| Customer         | Person whose bill or mobile top-up is being paid.       |
| Initiating actor | Authenticated customer or agent submitting the request. |
| Paying wallet    | Wallet from which funds are reserved and captured.      |
| Agent            | Optional participant entitled to commission.            |

For a normal customer payment, the customer and initiating actor are the same user, and `agentId` is absent.

For an agent-assisted payment, the initiating actor is the authorized agent and `agentId` identifies that agent.

The source of the paying wallet for agent-assisted payments remains a business decision. The model deliberately supports either approved arrangement without assuming that one has already been selected.

If the proposed rule that the initiating actor is always the participating agent is approved, `agentId` is technically derivable from `initiatedById` and the actor's role. It may still be retained as a historical association, provided consistency is enforced.

### **4.3 Idempotency metadata**

Idempotency is an application-level concern rather than a responsibility of the core Payment entity.

**Proposed:** Introduce a lightweight `PaymentRequestIdentity` value object in the application layer.

| Attribute            | Responsibility                                                |
| -------------------- | ------------------------------------------------------------- |
| `initiatedById`      | Scope the request to its authenticated initiator.             |
| `idempotencyKey`     | Identify repeated submissions.                                |
| `requestFingerprint` | Detect reuse of the same key with different request contents. |

Its information is stored alongside the Payment in the `payments` table.

| Application attribute | Database column       |
| --------------------- | --------------------- |
| initiatedById         | `initiated_by_id`     |
| idempotencyKey        | `idempotency_key`     |
| requestFingerprint    | `request_fingerprint` |

A unique constraint on initiating actor and idempotency key is proposed.

This approach explicitly represents all three concepts without requiring an additional `idempotency_records` table or making the Payment entity responsible for HTTP request handling.

The fingerprint should represent the normalized payment request, including the intended customer, paying wallet, inquiry and other relevant client-confirmed values.

The idempotency check must occur before a repeated request consumes the quote again or performs another financial operation.

The final fingerprint algorithm, key retention policy and original-response semantics require approval.

### **4.4 Corrected domain-to-table mapping**

| Domain or application concept              | Database representation                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------------------- |
| UserAccount                                | `users`                                                                                 |
| Wallet                                     | `wallets`                                                                               |
| LedgerEntry                                | `ledger_entries`                                                                        |
| WalletTopUp                                | `wallet_topups`                                                                         |
| FundHold                                   | `fund_holds`                                                                            |
| ServiceCategory                            | `service_categories`                                                                    |
| Biller                                     | `billers`                                                                               |
| BillerService                              | `biller_services`                                                                       |
| BillInquiry                                | `bill_inquiries`                                                                        |
| Payment                                    | `payments`                                                                              |
| PaymentRequestIdentity                     | Columns within `payments`                                                               |
| PaymentStateChange                         | `payment_state_history`                                                                 |
| PaymentRetry                               | `payment_retries`                                                                       |
| BillerCallbackRecord                       | `biller_callbacks`                                                                      |
| BillerOutcome                              | Value object; relevant attributes persisted in payment, history and integration records |
| FeeRule                                    | `fee_rules`                                                                             |
| Promotion                                  | `promotions`                                                                            |
| LimitRule                                  | `limit_rules`                                                                           |
| PaymentFinancialRecord                     | `payment_financial_records`                                                             |
| Notification                               | `notifications`                                                                         |
| NotificationTemplate                       | Configuration-based template definitions                                                |
| AuditRecord                                | `audit_logs`                                                                            |
| SettlementRecord                           | `settlement_records`                                                                    |
| ReconciliationReport                       | `reconciliation_reports`                                                                |
| ReconciliationDiscrepancy                  | `reconciliation_discrepancies`                                                          |
| RefundRequest — provisional                | `refund_requests` — provisional                                                         |
| Durable dispatch and outcome event records | `outbox_events` — proposed infrastructure table                                         |

Not every class requires its own database table.

Interfaces, value objects, enumerations, adapters and design-pattern participants may be represented in the domain or application design without being separate persisted entities.

### **4.5 Corrected relationships and multiplicities**

Following Lab 1, multiplicities must describe actual domain relationships, while foreign keys and uniqueness constraints must enforce the equivalent database structure.&#x20;

Lab 1(1).pdf



In the following table, multiplicities are expressed in the order Entity A : Entity B.

| Entity A                        | Entity B               | Multiplicity | Relationship                     |
| ------------------------------- | ---------------------- | ------------ | -------------------------------- |
| UserAccount                     | Wallet                 | 1 : 0..1     | Association                      |
| UserAccount — customer          | Payment                | 1 : 0..\*    | Association                      |
| UserAccount — initiator         | Payment                | 1 : 0..\*    | Association                      |
| UserAccount — agent             | Payment                | 0..1 : 0..\* | Association                      |
| Wallet — payer                  | Payment                | 1 : 0..\*    | Association                      |
| BillerService                   | Payment                | 1 : 0..\*    | Association                      |
| BillInquiry                     | Payment                | 1 : 0..1     | Association; single-use proposal |
| Wallet                          | FundHold               | 1 : 0..\*    | Association                      |
| Payment                         | FundHold               | 1 : 0..1     | Association                      |
| Wallet                          | LedgerEntry            | 1 : 0..\*    | Association                      |
| Payment                         | LedgerEntry            | 0..1 : 0..\* | Association                      |
| WalletTopUp                     | LedgerEntry            | 0..1 : 0..\* | Association                      |
| Payment                         | PaymentStateChange     | 1 : 1..\*    | Composition                      |
| Payment                         | PaymentFinancialRecord | 1 : 0..1     | Association                      |
| LedgerEntry — commission credit | PaymentFinancialRecord | 0..1 : 0..1  | Association                      |
| Payment                         | PaymentRetry           | 1 : 0..\*    | Association                      |
| Payment                         | BillerCallbackRecord   | 0..1 : 0..\* | Association                      |
| Biller                          | BillerCallbackRecord   | 1 : 0..\*    | Association                      |
| Payment                         | Notification           | 1 : 0..\*    | Association                      |
| UserAccount — recipient         | Notification           | 1 : 0..\*    | Association                      |
| Payment                         | RefundRequest          | 1 : 0..\*    | Association; provisional         |
| UserAccount — requester         | RefundRequest          | 1 : 0..\*    | Association; provisional         |
| UserAccount — reviewer          | RefundRequest          | 0..1 : 0..\* | Association; provisional         |

Additional constraints:

| Relationship                       | Business invariant                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| UserAccount–Wallet                 | Customers and agents have exactly one wallet under the proposed account model. Staff-only accounts have none. |
| Payment–BillInquiry                | The inquiry must belong to the same customer and service as the payment.                                      |
| Payment–FundHold                   | Rejected payments have no hold. Qualifying payments have exactly one historical hold record.                  |
| Payment–PaymentFinancialRecord     | Completed payments have exactly one financial record. All other payment states have none.                     |
| FundHold–Wallet                    | The hold's wallet must match the payment's paying wallet.                                                     |
| PaymentFinancialRecord–LedgerEntry | A positive commission must reference exactly one valid commission credit belonging to the same payment.       |
| LedgerEntry–Source transaction     | Current ledger movement types must reference exactly one payment or wallet top-up as appropriate.             |
| RefundRequest–Reviewer             | Pending requests have no reviewer; reviewed requests have exactly one authorized reviewer.                    |

Financial history must be retained even if an account or biller becomes disabled. Composition in the conceptual domain model must not be interpreted as permission to cascade-delete historical financial information.

### **4.6 Additional database corrections**

| Table                       | Additional or revised information                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `payments`                  | Add or align initiating actor, inquiry, failure reason, request fingerprint, pricing snapshots and completion timestamp. |
| `payment_state_history`     | Preserve normalized reason code, customer-facing explanation and available diagnostic reference.                         |
| `biller_callbacks`          | Preserve normalized outcome, provider error code and callback correlation information.                                   |
| `notifications`             | Add template key, message content, retry scheduling, last delivery error and delivery timestamp.                         |
| `bill_inquiries`            | Preserve quote ownership, service, applicable amounts and pricing validity.                                              |
| `audit_logs`                | Support references to financial records and provisional refund requests.                                                 |
| `payment_retries`           | Enforce unique payment and attempt-number combinations.                                                                  |
| `payment_financial_records` | Enforce one financial record per payment and a unique applicable commission credit reference.                            |

### **4.7 Revised candidate table count**

| Category                                           | Tables |
| -------------------------------------------------- | ------ |
| Previously proposed business and supporting tables | 21     |
| New payment financial records table                | +1     |
| Proposed durable outbox table                      | +1     |
| Provisional refund requests table                  | +1     |
| Total if all proposals are approved                | **24** |

The core candidate schema now contains 22 tables, increasing to 23 if the outbox design is approved and 24 if the optional refund-request workflow is also approved.

These tables remain distributed across the same eight business modules and shared infrastructure. No ninth business module is introduced.

## **5. Provisional FR-27 refund-request design**

Could — Requires team approval

### **5.1 Correct interpretation**

The initial proposal unnecessarily excluded the entire completed-payment refund-request feature because its financial execution mechanism was unresolved.

The FR-27 acceptance criteria in requirements.md separately describe:

- Recording customer refund requests.
- Authorized support review.
- Approval or rejection.
- Recording the decision for an agreed future processing procedure.
- Auditing request status changes.

These requirements can be modeled without changing the original Payment lifecycle.&#x20;

requirements(1).md



**Corrected decision:** Preserve the optional request and review workflow as a provisional design. Defer only the execution of financial refunds for Completed payments.

### **5.2 RefundRequest domain entity**

| Attribute       | Responsibility                             |
| --------------- | ------------------------------------------ |
| `id`            | Unique refund-request identifier           |
| `paymentId`     | Referenced Completed payment               |
| `requestedById` | Customer submitting the request            |
| `requestReason` | Customer's explanation                     |
| `status`        | Current request-review status              |
| `requestedAt`   | Submission timestamp                       |
| `reviewedById`  | Authorized support employee, when reviewed |
| `reviewedAt`    | Review timestamp, when applicable          |
| `reviewComment` | Approval or rejection explanation          |

Proposed operations:

| Operation     | Responsibility                                           |
| ------------- | -------------------------------------------------------- |
| `submit()`    | Create a pending refund request for an eligible payment. |
| `approve()`   | Record authorized support approval.                      |
| `reject()`    | Record authorized support rejection.                     |
| `isPending()` | Determine whether the request remains reviewable.        |

There is deliberately no financial `executeRefund()` operation.

### **5.3 RefundRequest statuses**

| Status   | Meaning                                                                   |
| -------- | ------------------------------------------------------------------------- |
| Pending  | Submitted and awaiting support review.                                    |
| Approved | Support has approved the request; financial execution is not implemented. |
| Rejected | Support has rejected the request.                                         |

Proposed request-status transitions:

| From    | Event                       | To       |
| ------- | --------------------------- | -------- |
| Pending | Authorized support approves | Approved |
| Pending | Authorized support rejects  | Rejected |

These belong exclusively to the RefundRequest entity. They are not additions to PaymentStatus and must not appear as states in the required payment state diagram.

### **5.4 Proposed request-review workflow**

1. Customer identifies one of their Completed payments.
2. Payment Processing verifies payment ownership and eligibility.
3. The system records a Pending RefundRequest.
4. An authorized support employee retrieves the request and associated payment information.
5. Support approves or rejects the request.
6. The system stores the reviewer, timestamp, decision and relevant audit information.
7. An approved request remains recorded for a future agreed refund-processing procedure.

Throughout this workflow, the original payment remains Completed.

Approval must not trigger a wallet credit, ledger adjustment, commission reversal or biller reversal.

### **5.5 Proposed refund_requests table**

| Column            | Constraint                                                   |
| ----------------- | ------------------------------------------------------------ |
| `id`              | Primary key                                                  |
| `payment_id`      | Mandatory FK to payments                                     |
| `requested_by_id` | Mandatory FK to users                                        |
| `request_reason`  | Required                                                     |
| `status`          | Pending, Approved or Rejected                                |
| `requested_at`    | Required                                                     |
| `reviewed_by_id`  | Nullable FK to users                                         |
| `reviewed_at`     | Nullable until reviewed                                      |
| `review_comment`  | Optional or required according to the approved review policy |

**Proposed module ownership:** Payment Processing, with authorization provided by Accounts and Wallet.

No new Refunds module is necessary.

A possible additional constraint is to allow no more than one Pending request per payment. Eligibility for subsequent requests, approved request finality and full versus partial refund requests require team clarification.

### **5.6 Separation from failed-payment refunds**

**Failed-payment refund**

Mandatory — FR-11, FR-12

Biller failure is definitively established.

The system releases the existing held funds automatically.

Payment transitions from Failed to Refunded.

No support approval is required.

A wallet ledger entry is created.

**Completed-payment refund request**

Provisional — FR-27

Customer requests review of a successful payment.

Support approves or rejects the request.

Payment remains Completed.

No financial execution is performed.

Request decisions are audited.

### **5.7 Impact on the six diagrams**

| Diagram                          | Treatment of FR-27                                                               |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Use-case                         | Include optional Request Refund and Review Refund Request use cases if approved. |
| Domain class                     | Include provisional RefundRequest and its associations.                          |
| Pay-a-bill sequence              | No FR-27 processing.                                                             |
| Refund-a-failed-payment sequence | No FR-27 processing. Exclusively represent automatic release of held funds.      |
| Payment state                    | No additional states or transitions.                                             |
| Database ER                      | Include provisional `refund_requests` table if approved.                         |

The request-review workflow partially addresses FR-27. It does not establish that completed-payment financial refunds have been implemented or that the underlying contradiction has been resolved.

## **6. Revised Phase 1 NFR measurement interpretation**

### **6.1 Identified inconsistency in the official brief**

The initial response treated NFR measurement as entirely deferred until Phase 2. That interpretation was insufficient.

| Document section      | Stated requirement                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| Brief §3.3, page 9    | Choose and measure at least six NFRs in Phase 1, with numerical evidence in tests or reports.             |
| Brief §4, pages 11–12 | Define at least six measurable NFRs and deliver a minimal runnable application with Docker and CI.        |
| Brief §4, Phase 2     | Implement the working backend, automated hard-case tests, domain coverage and architectural evaluation.   |
| Team Alignment        | Define measurable targets and measurement methods while acknowledging the implementation-stage ambiguity. |



PayLink Year Work Project - Student Brief(3).pdf

PayLink Year Work Project - Student Brief(3).pdf

PayLink_Phase1_Team_Alignment(1).md



**Corrected interpretation:** There is a genuine discrepancy concerning the evidence expected in Phase 1. Instructor clarification is required to determine whether design-level evidence and preliminary technical experiments are sufficient.

It is not appropriate to assume that all measurement can be deferred, nor to claim that an application skeleton satisfies the full operational targets.

### **6.2 Revised NFR verification matrix**

| NFR                 | Required target                                                             | Realistic Phase 1 evidence                                                                                                                                            | Full operational measurement                                                        |
| ------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| NFR-1 Correctness   | Zero double charges and zero negative balances                              | Review financial invariants, state transitions, uniqueness constraints and transaction boundaries. If permitted, perform isolated PostgreSQL concurrency experiments. | Automated duplicate-payment, duplicate-callback and concurrent-wallet tests.        |
| NFR-2 Performance   | 100 payments/sec sustained for 1 minute                                     | Record hardware, test workload and benchmark methodology. Application skeleton throughput may be measured as preliminary evidence only.                               | Sustained payment-processing load test against the implemented mock billers.        |
| NFR-3 Resilience    | Other billers continue working during a biller outage                       | Review adapter isolation, timeout boundaries and independent processing design. If mock adapters exist, perform a limited isolation experiment.                       | Disable one mock biller while submitting payments to the others.                    |
| NFR-4 Modifiability | Adding a biller changes only Integration and configuration                  | Inspect proposed module dependencies and perform an architecture-level change-impact analysis for an additional biller.                                               | Add a working adapter and inspect the actual Git diff and passing regression tests. |
| NFR-5 Auditability  | 100% of money movements have an audit record containing who, when and why   | Produce a traceability matrix covering every proposed financial movement and its audit mechanism.                                                                     | Execute actual financial operations and verify their corresponding audit records.   |
| NFR-6 Testability   | At least 70% domain line coverage in §3.3; above 70% for final deliverables | Verify that CI can execute tests and generate coverage reports where domain code exists.                                                                              | Measure implemented domain-logic coverage through the CI pipeline.                  |

Design reviews and preliminary experiments are useful evidence, but they must not be mislabeled as full operational measurements.

### **6.3 Current measurement status**

| NFR   | Target                                            | Actual measured result                   |
| ----- | ------------------------------------------------- | ---------------------------------------- |
| NFR-1 | Zero duplicate charges; zero negative balances    | Not measured                             |
| NFR-2 | 100 payments/sec for 60 seconds                   | Not measured                             |
| NFR-3 | Unaffected billers remain operational             | Not measured                             |
| NFR-4 | Changes confined to Integration and configuration | Not measured against implemented code    |
| NFR-5 | 100% financial audit coverage                     | Not measured against actual transactions |
| NFR-6 | At least 70% domain line coverage                 | Not measured                             |

No tests, benchmarks, coverage analysis or technical experiments have been executed as part of this design revision.

### **6.4 Proposed instructor clarification**

> Section 3.3 requires six non-functional requirements to be measured during Phase 1, while Section 4 requires measurable NFRs and a minimal application skeleton. Are design-level verification, documented measurement methods and preliminary technical experiments sufficient for Phase 1, with full operational measurements performed after the Phase 2 implementation?

Until clarified, the team should document all six targets, available preliminary evidence, planned measurement methods and current measurement status.

The NFR targets themselves remain unchanged.

## **7. Updated requirements traceability**

Only requirements affected by the six corrections are included below. All other functional requirements and priorities remain unchanged.

### **7.1 Diagram abbreviations**

| ID | Diagram                          |
| -- | -------------------------------- |
| UC | Use-case                         |
| DC | Domain class                     |
| PS | Pay-a-bill sequence              |
| RS | Refund-a-failed-payment sequence |
| ST | Payment state                    |
| ER | Database ER                      |

### **7.2 Revised functional traceability matrix**

| FR    | Priority | Responsible modules                                   | Corrected design coverage                                                                                                  | Diagrams                 |
| ----- | -------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| FR-5  | Must     | Accounts and Wallet                                   | Immutable wallet ledger; separate platform financial records.                                                              | DC, PS, RS, ER           |
| FR-8  | Must     | Payment Processing, Catalog, Integration, Fees        | Explicit inquiry reference, quote ownership and confirmed pricing.                                                         | UC, DC, PS, ER           |
| FR-9  | Must     | Payment Processing, Accounts and Wallet, Integration  | Consistent customer, initiator, payer and inquiry associations.                                                            | UC, DC, PS, ST, ER       |
| FR-10 | Must     | Payment Processing                                    | PaymentRequestIdentity, persisted fingerprint and request uniqueness.                                                      | DC, PS, ER               |
| FR-11 | Must     | Payment Processing                                    | Preserve official lifecycle; normalized failure reasons; independent RefundRequest statuses.                               | DC, PS, RS, ST, ER       |
| FR-12 | Must     | Payment Processing, Accounts and Wallet               | Atomic hold capture and release; separation from completed-payment refund requests.                                        | DC, PS, RS, ST, ER       |
| FR-13 | Must     | Payment Processing, Integration, Reconciliation       | Indeterminate outcomes remain distinct from confirmed refusal.                                                             | DC, PS, ST, ER           |
| FR-14 | Must     | Integration, Payment Processing                       | Duplicate callbacks cannot repeat financial records, commission credits or outcome notifications.                          | UC, DC, PS, ST, ER       |
| FR-15 | Must     | Integration, Catalog                                  | Normalized biller outcomes include provider error codes and customer-facing reasons.                                       | UC, DC, PS, ER           |
| FR-16 | Must     | Fees and Commissions                                  | Preserve confirmed fee and promotion snapshots; recognize income only upon completion.                                     | DC, PS, ER               |
| FR-17 | Should   | Payment Processing, Fees, Accounts and Wallet         | Explicit agent participation, actual commission ledger credit and platform commission expense.                             | UC, DC, PS, ER           |
| FR-20 | Must     | Payment Processing                                    | Complete payment history with normalized refusal reasons and relevant diagnostic information.                              | UC, DC, ER               |
| FR-22 | Must     | Notifications                                         | SMS and push for completion and failure; failure messages include clear reasons. Module also supports email and templates. | UC, DC, PS, RS, ER       |
| FR-23 | Should   | Notifications                                         | Initial delivery plus three retries; mark Undelivered; isolate delivery failures.                                          | DC, PS, RS, ER           |
| FR-25 | Must     | Shared audit facility and relevant modules            | Audit wallet movements, platform fee income, commission expenses and provisional refund decisions.                         | DC, PS, RS, ER           |
| FR-27 | Could    | Payment Processing, Accounts and Wallet authorization | Provisional refund request and review workflow; financial execution unresolved.                                            | UC, DC, ER — provisional |
| FR-28 | Could    | Payment Processing, Fees, Reconciliation              | Derive realized fee and commission totals from financial records.                                                          | UC, DC, ER               |

### **7.3 Updated hard-case verification**

| Hard case                          | Revised design expectation                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| HC-1 — Duplicate request           | Same request identity produces one payment and one set of financial operations.                                                       |
| HC-3 — AquaCo refusal              | Normalize refusal reason, record it in history, release held funds and send SMS and push failure notifications containing the reason. |
| HC-5 — SMS provider unavailable    | Payment and platform financial records remain committed. SMS is retried independently until delivered or Undelivered.                 |
| HC-6 — Duplicate TopUpNet callback | No repeated capture, commission credit, financial record or outcome notification. Duplicate delivery is logged.                       |
| HC-7 — Settlement discrepancy      | Flag the discrepancy without silently changing final payment states or creating compensating financial movements.                     |

### **7.4 Requirements coverage status**

Must

# **19**

Preserved

Should

# **7**

Preserved

Could

# **2**

Preserved

All 28 functional requirements retain their original priorities. FR-27 now has a provisional design for request submission and review rather than being excluded entirely.

## **8. Consolidated design baseline for diagram generation**

This section supersedes the affected portions of the initial foundation. Unaffected decisions remain in place.

### **8.1 Architectural baseline**

| Area                          | Working baseline                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| Backend                       | NestJS with JavaScript                                                                              |
| Database                      | PostgreSQL                                                                                          |
| Architecture                  | Modular monolith with hexagonal ports-and-adapters principles                                       |
| Business modules              | Eight, unchanged                                                                                    |
| Design patterns               | Adapter, Factory, Strategy, State, Chain of Responsibility, Observer                                |
| External billers              | ElectroCo, AquaCo, TopUpNet; NetCo optional                                                         |
| Wallet funding                | Simulated card and agent cash only                                                                  |
| Financial representation      | Immutable wallet ledger and immutable payment financial records                                     |
| Monetary arithmetic           | Exact decimal                                                                                       |
| Concurrency                   | PostgreSQL row locking and atomic transactions                                                      |
| Idempotency                   | Request identity, uniqueness constraints, stable provider references and financial-operation guards |
| Notifications                 | SMS, email, push, message templates and retries                                                     |
| Payment outcome notifications | SMS and push mandatory                                                                              |
| Biller refusals               | Normalized reason code, customer-facing explanation and retained diagnostic information             |
| FR-27                         | Provisional RefundRequest workflow; no completed-payment financial execution                        |
| Asynchronous processing       | TopUpNet callbacks, durable retries and outcome events                                              |
| Diagram format                | Editable PlantUML source files                                                                      |

### **8.2 Authoritative payment lifecycle**

The official lifecycle remains completely unchanged.

| From         | Event                                                                 | To           |
| ------------ | --------------------------------------------------------------------- | ------------ |
| Initiated    | Checks pass and sufficient funds exist                                | FundsHeld    |
| Initiated    | Checks fail or insufficient funds                                     | Rejected     |
| FundsHeld    | Request sent to biller                                                | SentToBiller |
| SentToBiller | Biller confirms                                                       | Completed    |
| SentToBiller | Biller refuses                                                        | Failed       |
| SentToBiller | No answer within timeout                                              | Unknown      |
| Unknown      | Later confirmation                                                    | Completed    |
| Unknown      | Later refusal or authoritative reconciliation establishes non-payment | Failed       |
| Failed       | Hold successfully released                                            | Refunded     |

**8 official states · 9 allowed transitions · 3 final states**

Completed, Rejected and Refunded remain final.

Notification statuses, RefundRequest statuses, FundHold statuses and normalized BillerOutcome types are separate concepts. They must never be incorporated into PaymentStatus.

### **8.3 Mandatory cross-diagram consistency rules**

| Diagram                     | Revised design baseline                                                                                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-use-case.puml`          | External actors only. Include notification-provider interactions. Include FR-27 request and review use cases only as provisional functionality if approved.                                                                   |
| `02-domain-class.puml`      | Include corrected Payment references, PaymentFinancialRecord, NotificationTemplate, normalized BillerOutcome and provisional RefundRequest.                                                                                   |
| `03-pay-bill-sequence.puml` | Preserve atomic completion, fee recognition, commission credit, clear refusal reasons, idempotency, timeout handling and asynchronous callbacks.                                                                              |
| `04-refund-sequence.puml`   | Represent confirmed failure, release of held funds, ledger entry, audit and Refunded status. Preserve the failure reason without generating duplicate notifications. No support approval or completed-payment refund request. |
| `05-payment-state.puml`     | Exactly the official eight states and nine transitions. No additional refund-request or notification states.                                                                                                                  |
| `06-database-er.puml`       | Reflect revised financial records, payment references, notification information, uniqueness constraints and approved optional tables.                                                                                         |
| `README.md`                 | Document approved decisions, proposals, unresolved assumptions, traceability and NFR measurement status.                                                                                                                      |

### **8.4 Financial safety rules**

The following invariants must be consistently reflected across the relevant diagrams.

- Every wallet balance change creates an immutable ledger entry.
- Available and held balances must never become negative.
- Each qualifying payment creates exactly one hold.
- A hold can be captured or released once, never both.
- Unknown payments retain held funds.
- TopUpNet acceptance is not final success.
- Completed payments recognize service fee income and applicable agent commission exactly once.
- Notification failures do not reverse financial transactions.
- Approval of a RefundRequest does not change payment status or financial records.
- External biller protocols remain isolated from application and domain logic.

### **8.5 Revised design quantities**

Business modules

# **8**

Unchanged

Design patterns

# **6**

Unchanged

Notification channels

# **3**

Corrected

Core candidate tables

# **22**

24 with both provisional additions

Candidate REST endpoints

# **28**

Existing proposal retained

Functional requirements

# **28/28**

All priorities preserved

The provisional FR-27 workflow could introduce additional submission and review endpoints if approved. These are not necessary to meet the minimum of 20 REST endpoints.

## **9. Remaining unresolved decisions**

The following consolidates the unresolved decisions from the initial proposal and this correction. Proposed resolutions remain subject to human approval.

### **9.1 Decisions requiring instructor clarification**

| ID    | Question                                                                           | Recommended treatment                                                             |
| ----- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| CL-01 | How should approved refund requests for Completed payments eventually be executed? | Preserve Completed as final. Implement no financial execution until clarified.    |
| CL-02 | What NFR measurements are expected during Phase 1?                                 | Confirm whether design-level evidence and preliminary experiments are sufficient. |
| CL-03 | What happens if a payment in FundsHeld definitively cannot be dispatched?          | Do not invent a direct refund or failure transition. Clarify recovery behavior.   |
| CL-04 | When should an accepted TopUpNet request with no final callback become Unknown?    | Retain SentToBiller after acceptance; clarify the final-outcome timeout.          |
| CL-05 | Do single-payment and daily limits include the service fee?                        | Keep configurable limit evaluation; obtain clarification on the amount basis.     |

### **9.2 Business decisions requiring team approval**

| ID    | Decision                       | Current proposal                                                                                                    |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| BD-01 | Agent-assisted payment funding | Determine whether the customer's or agent's wallet funds the payment and how customer authorization is established. |
| BD-02 | Daily limit reset              | Midnight in Africa/Cairo timezone.                                                                                  |
| BD-03 | Daily limit accounting         | Include qualifying in-flight and completed payments; exclude rejected and definitively refunded payments.           |
| BD-04 | Velocity rule counting         | Count unique payment attempts, excluding idempotent replays.                                                        |
| BD-05 | Automatic block trigger        | Reject the sixth qualifying attempt and block the account for ten minutes.                                          |
| BD-06 | Promotion overlap              | Provisionally allow one active selected-biller promotion.                                                           |
| BD-07 | Monetary rounding              | Two-decimal posted amounts; agree on exact rounding mode.                                                           |
| BD-08 | Inquiry validity               | Configurable quote expiry and renewed confirmation when pricing changes.                                            |
| BD-09 | Inquiry reuse                  | Single-use quote proposal; clarify whether rejected or refunded payments may reuse an inquiry.                      |
| BD-10 | Mobile top-up inquiry          | Quote based on phone number and requested amount.                                                                   |
| BD-11 | Partial bill payments          | Clarify supported behavior for each biller.                                                                         |
| BD-12 | Verification approval          | Confirm required information and authorized approving role.                                                         |
| BD-13 | FR-27 request eligibility      | Confirm request limits, reasons and whether full or partial amounts may be requested.                               |
| BD-14 | Email notification triggers    | Support email as required; determine when email delivery should occur.                                              |
| BD-15 | Additional refund confirmation | Determine whether Refunded generates a separate customer message.                                                   |
| BD-16 | Daily reporting                | Agree on timezone, gross/net fee reporting and failure-count semantics.                                             |
| BD-17 | Staff permissions              | Confirm role consolidation and permissions for support, finance and operations.                                     |

### **9.3 Technical decisions requiring team approval**

| ID    | Decision                                  | Current proposal                                                                        |
| ----- | ----------------------------------------- | --------------------------------------------------------------------------------------- |
| TD-01 | Module boundaries                         | Preserve the eight-module architecture.                                                 |
| TD-02 | Account modeling                          | One UserAccount entity with role-based authorization.                                   |
| TD-03 | Wallet concurrency                        | Pessimistic PostgreSQL row locking with consistent lock ordering.                       |
| TD-04 | Ledger representation                     | Signed available and held deltas in immutable records.                                  |
| TD-05 | Platform accounting                       | Immutable PaymentFinancialRecord; no artificial platform wallet.                        |
| TD-06 | Idempotency                               | Initiating-actor-scoped key and canonical request fingerprint.                          |
| TD-07 | Idempotency response semantics            | Confirm retention duration and handling of repeated in-progress requests.               |
| TD-08 | Callback authentication and deduplication | Confirm exact mock callback contract and event identifiers.                             |
| TD-09 | Dispatch recovery                         | Stable biller references, durable dispatch records and safe status queries.             |
| TD-10 | Unknown retry intervals                   | Propose absolute offsets of 1, 5 and 15 minutes.                                        |
| TD-11 | Notification retry intervals              | Three retries for all channels; timing and acknowledgement semantics require approval.  |
| TD-12 | Message templates                         | Configuration-based templates with persisted rendered messages.                         |
| TD-13 | Biller error normalization                | Define stable reason codes and safe customer-facing messages inside Biller Integration. |
| TD-14 | Asynchronous infrastructure               | Internal events and PostgreSQL outbox initially; support Phase 2 evolution.             |
| TD-15 | Settlement authority                      | Define when settlement evidence conclusively establishes non-payment.                   |
| TD-16 | Database schema                           | Review 22 core candidate tables and two proposed additions.                             |
| TD-17 | Performance methodology                   | Agree on workload mix, accepted versus completed throughput and test environment.       |
| TD-18 | Manual versus automatic blocks            | Store separately so automatic expiry cannot remove a manual block.                      |
| TD-19 | Pattern implementation                    | Preserve all six selected patterns with justified responsibilities.                     |
| TD-20 | Notification destinations                 | Confirm simulated SMS, email and push recipient data requirements.                      |

### **9.4 Revision verification summary**

| Verification criterion from Lab 2 | Revision result                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| Correctness                       | Notification scope, accounting and refusal-reason handling corrected.                      |
| Completeness                      | FR-27 request-review capability restored provisionally.                                    |
| Consistency                       | Payment references, domain relationships and persistence aligned.                          |
| Simplicity                        | No fake platform user, unnecessary business module or full accounting platform introduced. |
| Traceability                      | All affected requirements retain their original priorities and diagram mappings.           |
| Testability                       | NFR targets, preliminary evidence and full operational measurement requirements separated. |

This revision represents a genuine human-reviewed correction of the initial AI-generated design, consistent with Lab 2's iterative refinement methodology and Lab 5's requirement to review and correct design artifacts.&#x20;

Lab 2(1).pdf

Lab 5(1).pdf



**Suggested prompt-log verdict:** Fixed — the initial AI-generated foundation contained six identified issues involving requirements completeness, financial accounting consistency, domain-to-database mapping, NFR measurement interpretation, optional refund-request scope and failure-reason propagation. The targeted follow-up prompt corrected their design treatment without changing the official payment lifecycle.

**Final status: Revised design foundation awaiting human review.**

No PlantUML diagrams, implementation code, requirements modifications or repository changes have been generated.
~~~~

</details>

## 5. Design use-case diagram

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated the first use-case diagram with customer, agent, administrator, support, external billers and mock notification provider, covering FR-1–FR-28.
- **Verdict** Fixed in [Entry 6](#6-design-use-case-diagram-correction). Excessive notes and implementation detail, incomplete verification-upgrade modeling, unapproved administrator reconciliation access, redundant TopUpNet outcome association and overly narrow audit annotation required correction.
- **Associated files** `docs/design/01-use-case.puml`.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**



You are a software architect assisting with the Phase 1 Design Pack for PayLink, a bill-payment and digital wallet backend.



I have reviewed your revised design foundation and accept it as the working baseline for diagram generation. Decisions explicitly marked as provisional or unresolved must retain that status.



We will now generate the first of the six required diagrams using the UML principles from Lab 1, the structured prompting approach from Lab 2, and the augmented design methodology from Lab 5.



**2. Task**



Generate a complete UML use-case diagram for PayLink using PlantUML.



The diagram must represent the system boundary, external actors, their interactions with PayLink, and the functionality described in the project requirements.



**3. Input**



Use:

- The attached official PayLink student brief.
- requirements.md, including FR-1 through FR-28 and their acceptance criteria.
- The team alignment document.
- Your initial design foundation and the corrected Revision 2 foundation.
- The UML and prompt engineering guidelines in the attached labs.

Consider the following human actors:

- Customer.
- Agent.
- Administrator.
- Support Employee.

Consider the following external system actors:

- Biller, with ElectroCo, AquaCo and TopUpNet as specialized actors where appropriate.
- Mock Notification Provider.

NetCo is optional and should not be presented as a required integration.



Operations, finance, compliance and security responsibilities must be represented where relevant without silently introducing or approving new authorization roles.



**4. Constraints**

- Use formal UML use-case notation and valid PlantUML syntax.
- Place all PayLink use cases inside a clearly named PayLink system boundary.
- Place external actors outside the system boundary.
- Cover all mandatory functional requirements and represent Should and Could requirements according to their priorities.
- Include customer registration, authentication, verification, wallet management, simulated wallet top-up, biller selection, bill inquiry, fee review, payment confirmation, payment processing, transaction history, agent-assisted payments, commissions, administrative configuration, customer support, notifications, auditing and reconciliation.
- Distinguish simulated wallet top-ups from mobile top-up payments through TopUpNet.
- Represent asynchronous TopUpNet callbacks appropriately.
- Represent automatic failed-payment refunds without requiring customer or support approval.
- Preserve the distinction between automatic failed-payment refunds and the provisional FR-27 completed-payment refund-request workflow.
- Mark FR-27 request submission and support review as provisional Could functionality. Do not represent financial execution of completed-payment refunds.
- Do not treat Payment Service, Wallet Service, PostgreSQL, Ledger, Fraud Checker, Retry Scheduler or other internal components as external actors.
- Do not represent payment states as actors or standalone user goals.
- Do not create a separate use case for every internal method, database operation or implementation detail. Internal functional requirements may be represented through included behavior, constraints, notes or traceability documentation.
- Use associations, actor generalization, <\<include>> and <\<extend>> relationships only when their UML semantics are appropriate.
- An <\<include>> relationship must represent mandatory reused behavior.
- An <\<extend>> relationship must represent conditional additional behavior at an appropriate extension point.
- Do not use <\<include>> or <\<extend>> merely to represent chronological order.
- If a bill inquiry is completed before payment confirmation, represent that relationship accurately instead of implying that every confirmed payment automatically performs another inquiry.
- Preserve the original payment lifecycle and monetary safety rules.
- Do not introduce new functional requirements or silently resolve remaining business ambiguities.
- Group related use cases into logical packages where helpful, while maintaining one PayLink system boundary.
- Keep the diagram readable, professional and suitable for undergraduate software architecture documentation.
- Avoid unnecessary colors, decorative elements and excessive relationships.

**5. Expected Output**



Return one complete PlantUML source code block containing the use-case diagram, beginning with @startuml and ending with @enduml.



The target filename is:



/docs/design/01-use-case.puml



Include appropriate PlantUML comments identifying the functional requirements associated with the use cases and explaining any important provisional assumptions.



Ensure that FR-1 through FR-28 can be traced to the diagram's use cases, included behavior or documented constraints without forcing every internal requirement into a separate use case.



Before returning the source code, review the diagram for:

- Correct actor placement.
- Appropriate system boundaries.
- Correct UML relationship semantics and arrow directions.
- Functional requirement coverage.
- Consistency with the revised design foundation.
- Readability.
- PlantUML syntax.

Return only the PlantUML source code. Do not generate any other diagrams, screenshots, backend implementation code or repository changes.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' ============================================================
' PayLink - Phase 1 Design Pack
' File: /docs/design/01-use-case.puml
' Diagram: UML Use-Case Diagram
' Baseline: Human-reviewed Design Foundation, Revision 2
'
' Sources:
' - PayLink Year Work Project - Student Brief, Sections 2 and 3
' - requirements.md, FR-1 through FR-28
' - PayLink_Phase1_Team_Alignment.md
' - Lab 1: OOP and UML Revision
' - Lab 2: Prompt Engineering
' - Lab 5: Augmented Design using Prompts
'
' Priority convention:
' [Must]   = Mandatory functional requirement
' [Should] = Recommended functional requirement
' [Could]  = Optional functional requirement
'
' Authentication is derived from the official brief Section 2.2.
' Provisional decisions do not represent approved business rules.
' ============================================================

title PayLink - Use-Case Diagram

left to right direction

skinparam shadowing false
skinparam packageStyle rectangle
skinparam defaultFontSize 12

' ============================================================
' External Human Actors
' ============================================================

actor Customer as Customer
actor Agent as Agent
actor Administrator as Admin
actor "Support Employee" as Support

' Operations, finance, compliance and security responsibilities
' are represented through administrative and support use cases.
' Separate authorization roles have not been approved.

' ============================================================
' External System Actors
' ============================================================

actor Biller as Biller
actor ElectroCo as ElectroCo
actor AquaCo as AquaCo
actor TopUpNet as TopUpNet

actor "Mock Notification\nProvider" as NotificationProvider

' Actor generalization:
' The specialized billers inherit the common Biller interactions.

Biller <|-- ElectroCo
Biller <|-- AquaCo
Biller <|-- TopUpNet

' NetCo is an optional integration and is deliberately excluded
' from the required external actor baseline.

' ============================================================
' PayLink System Boundary
' ============================================================

rectangle "PayLink System" {

    ' ========================================================
    ' 1. Accounts and Wallet Management
    ' ========================================================

    package "Accounts and Wallet Management" {

        ' FR-1 [Must]
        usecase "Register Customer\n[Must]" as UC_Register

        ' Official brief Section 2.2 - Login and account identification
        usecase "Authenticate User" as UC_Login

        ' FR-2 [Should]
        usecase "Request Verification\nUpgrade [Should]" as UC_Verification

        ' FR-3 [Must]
        usecase "View Available and\nHeld Wallet Balances\n[Must]" as UC_Balance

        ' FR-3 [Must]
        usecase "View Wallet\nTransaction History\n[Must]" as UC_WalletHistory

        ' FR-4 [Must]
        usecase "Fund Wallet Using\nSimulated Card\n[Must]" as UC_CardTopUp

        ' FR-4 [Must]
        usecase "Fund Customer Wallet\nThrough Agent Cash Deposit\n[Must]" as UC_CashDeposit

        note bottom of UC_Verification
            Basic accounts may request
            an upgrade to Verified.

            Verification evidence and the
            approving role remain unresolved.
        end note

        note bottom of UC_CashDeposit
            Wallet funding is simulated.

            Real payment gateways and
            actual money transfers are
            outside the project scope.
        end note
    }

    ' ========================================================
    ' 2. Biller Catalog, Inquiry and Payment Processing
    ' ========================================================

    package "Bill Inquiry and Payment Processing" {

        ' FR-7 [Must]
        usecase "Browse and Select\nBiller Services [Must]" as UC_BrowseBillers

        ' FR-8, FR-15, FR-16 [Must]
        usecase "Inquire and Review\nAmount, Fee and Total\n[Must]" as UC_Inquiry

        ' FR-9, FR-10, FR-11, FR-12,
        ' FR-15, FR-18 [Must]
        ' FR-19 [Should]
        usecase "Confirm and Pay Bill\nor Mobile Top-up\nFrom Wallet [Must]" as UC_Pay

        ' FR-17 [Should]
        usecase "Pay on Behalf\nof Customer [Should]" as UC_AgentPayment

        ' FR-9, FR-11, FR-12,
        ' FR-13, FR-14, FR-15 [Must]
        usecase "Resolve Payment\nOutcome [Must]" as UC_Outcome

        ' FR-11, FR-12 [Must]
        usecase "Automatically Refund\nFailed Payment [Must]" as UC_FailedRefund

        ' FR-9 - Customer retrieves the current payment result
        ' Supports FR-13 for payments with Unknown outcomes.
        usecase "View Payment Status" as UC_PaymentStatus

        ' FR-17:
        ' Agent-assisted payment necessarily reuses the common
        ' payment-confirmation and wallet-payment behavior.
        ' The same financial checks and lifecycle apply.

        UC_AgentPayment ..> UC_Pay : <<include>>

        ' FR-11, FR-12:
        ' Automatic hold release is conditional behavior.
        ' It extends outcome resolution only when failure
        ' has been definitively established.
        '
        ' Extension direction: extending use case -> base use case.

        UC_FailedRefund ..> UC_Outcome : <<extend>>\n[Confirmed failure]

        note top of UC_Inquiry
            FR-8, FR-16:
            Review bill amount, applicable
            service fee and total before
            confirming payment.

            A mobile top-up quote is proposed
            for TopUpNet; its exact inquiry
            contract remains unresolved.
        end note

        note bottom of UC_Pay
            FR-5, FR-10, FR-11, FR-12,
            FR-18, FR-19, FR-25:

            Preconditions:
            - Authenticated and authorized requester
            - Previously reviewed valid inquiry or quote

            Financial constraints:
            - Enforce idempotency and payment limits
            - Check blocked accounts and available funds
            - Apply velocity rule (Should)
            - Hold funds before contacting the biller
            - Use exact-decimal calculations
            - Record immutable ledger and audit entries
            - Prevent concurrent overspending
            - Recognize fee income only on completion

            The official payment lifecycle applies.
        end note

        note bottom of UC_AgentPayment
            FR-17:
            Credit 40% of the service fee
            to the agent wallet only when
            the payment completes.

            Record the commission expense
            and wallet ledger credit atomically.

            The paying wallet and customer
            authorization policy remain open.
        end note

        note right of UC_Outcome
            FR-11, FR-13, FR-14:

            Extension point:
            confirmed failure

            Handle synchronous biller responses,
            asynchronous TopUpNet callbacks,
            status queries and authoritative
            reconciliation outcomes.

            TopUpNet acceptance is not success.
            Duplicate callbacks are ignored
            and logged.

            A timeout produces Unknown.
            Retain held funds and re-query
            after 1, 5 and 15 minutes.

            After three unresolved queries,
            await reconciliation.
        end note

        note bottom of UC_FailedRefund
            Confirmed failure is required.

            Release the existing hold once
            and record the ledger movement.

            Failed transitions to Refunded.

            Never automatically refund Unknown.
            No customer or support approval
            is required.
        end note

        ' Inquiry and payment confirmation are deliberately
        ' separate use cases.
        '
        ' There is no include relationship from UC_Pay to
        ' UC_Inquiry because a previously reviewed inquiry
        ' is a precondition, not an inquiry that must be
        ' repeated during every payment confirmation.
        '
        ' Outcome resolution may occur during synchronous
        ' payment processing or later through an independent
        ' asynchronous interaction.
        '
        ' No include relationship is imposed between UC_Pay
        ' and UC_Outcome because rejected payments need not
        ' contact a biller and delayed outcomes may arrive
        ' after the original payment request has returned.
        '
        ' Wallet funding (FR-4) is distinct from a mobile
        ' top-up payment through TopUpNet (FR-9, FR-15).
    }

    ' ========================================================
    ' 3. Administration
    ' ========================================================

    package "Administration" {

        ' FR-6 [Must]
        usecase "Manage Billers\nand Services [Must]" as UC_ManageBillers

        ' FR-16 [Must]
        ' FR-24 [Should]
        usecase "Configure Fees, Promotions\nand Payment Limits\n[Should]" as UC_Configuration

        ' FR-28 [Could]
        usecase "View Daily Payment and\nFinancial Totals [Could]" as UC_DailyTotals

        note bottom of UC_ManageBillers
            Add, edit and disable
            billers and services.

            Disabling a provider does not
            remove historical records or
            prevent pending outcome resolution.
        end note

        note bottom of UC_Configuration
            Business rules are configurable.

            FR-24 permits fee and limit
            changes without redeployment.

            FR-16 fee calculation and
            promotion behavior remain Must.

            Configuration changes are audited.
        end note

        ' FR-28:
        ' Daily totals include payment counts, gross service
        ' fees earned, commissions paid and failures per biller.
        '
        ' Net fee income is derived from gross fee income
        ' minus commission expenses.
        '
        ' Reporting timezone and failure-count semantics
        ' remain unresolved.
    }

    ' ========================================================
    ' 4. Customer Support and Optional Refund Requests
    ' ========================================================

    package "Customer Support" {

        ' FR-20 [Must]
        usecase "Search Payments and\nView Full History [Must]" as UC_SearchPayment

        ' FR-21 [Should]
        usecase "Block or Unblock\nCustomer Account [Should]" as UC_BlockAccount

        ' FR-27 [Could] - Provisional
        usecase "Submit Refund Request\nfor Completed Payment\n[Could - Provisional]" as UC_RequestRefund

        ' FR-27 [Could] - Provisional
        usecase "Review Refund Request\n[Could - Provisional]" as UC_ReviewRefund

        note bottom of UC_SearchPayment
            FR-20:
            Retrieve payment by reference,
            including amounts, status,
            lifecycle history, biller outcomes
            and relevant failure reasons.

            Authorized investigation may
            access associated audit information.
        end note

        note bottom of UC_BlockAccount
            Manual account blocking is distinct
            from automatic velocity blocking.

            Support actions must be audited.
        end note

        note bottom of UC_ReviewRefund
            FR-27 is provisional Could functionality.

            Support may approve or reject
            a recorded refund request.

            Approval does not execute
            a financial refund.

            The original payment remains Completed.
            Request decisions are audited.
        end note

        ' FR-27 is independent of automatic failed-payment
        ' refunds under FR-11 and FR-12.
        '
        ' Submission and review are separate user goals.
        ' Neither includes nor extends the other merely
        ' because review occurs after submission.
        '
        ' No completed-payment financial refund use case
        ' is introduced.
        '
        ' No Completed -> Refunded transition is permitted.
    }

    ' ========================================================
    ' 5. Notifications
    ' ========================================================

    package "Notifications" {

        ' FR-22 [Must]
        ' FR-23 [Should]
        usecase "Deliver Payment Outcome\nNotifications [Must]" as UC_Notifications

        note bottom of UC_Notifications
            FR-22:
            Send SMS and push notifications
            on confirmed completion or failure.

            Support SMS, email and push
            with channel-specific templates.

            Failure messages include a clear,
            customer-facing refusal reason.

            FR-23 (Should):
            Retry unsuccessful delivery
            three times, then mark Undelivered.

            Notification failure never reverses
            a financial transaction.
        end note

        ' Official brief Section 3.1 requires all three
        ' notification channels and message templates.
        '
        ' FR-22 specifically requires SMS and push for
        ' payment completion and failure.
        '
        ' Email delivery triggers remain unresolved.
        '
        ' Notification retries apply to all three channels
        ' according to requirements.md FR-23 acceptance criteria.
        ' Retry intervals remain subject to approval.
        '
        ' Unknown payments must not generate definitive
        ' success or failure notifications.
        '
        ' Notifications are asynchronous consequences of
        ' committed payment outcomes, not mandatory synchronous
        ' steps inside every payment request.
    }

    ' ========================================================
    ' 6. Reconciliation
    ' ========================================================

    package "Reconciliation" {

        ' FR-26 [Should]
        usecase "Reconcile Daily\nBiller Settlements\n[Should]" as UC_Reconcile

        ' FR-26 [Should]
        usecase "View Reconciliation\nReports and Discrepancies\n[Should]" as UC_ReconciliationReport

        note bottom of UC_Reconcile
            Compare PayLink payment records
            with biller settlement information.

            Flag missing or inconsistent records.

            Authoritative evidence may resolve
            Unknown payments according to the
            official payment lifecycle.

            Never silently change a final state.
        end note

        ' Reconciliation is scheduled internally.
        ' No external Scheduler actor is introduced.
        '
        ' Support reviews discrepancies. Administrative
        ' access remains subject to approved permissions.
        '
        ' Settlement reports are independent of optional
        ' NetCo daily CSV payment integration.
    }

    ' ========================================================
    ' 7. Cross-Cutting Audit Requirements
    ' ========================================================

    ' FR-25 [Must]
    ' Audit recording is a mandatory internal responsibility,
    ' not an independent user goal or external actor.
    '
    ' Represent it as a system-wide constraint rather than
    ' adding include relationships to every financial and
    ' administrative use case.

    note "System-wide audit constraint [Must - FR-25]\n\nEvery money movement and administrative action\nmust be recorded with who, when and why.\n\nWallet movements, realized fee income,\ncommission expenses and support decisions\nmust remain traceable." as AuditConstraint

    AuditConstraint .. UC_SearchPayment
}

' ============================================================
' Customer Associations
' ============================================================

Customer -right- UC_Register
Customer -right- UC_Login
Customer -right- UC_Verification
Customer -right- UC_Balance
Customer -right- UC_WalletHistory
Customer -right- UC_CardTopUp
Customer -right- UC_CashDeposit

Customer -right- UC_BrowseBillers
Customer -right- UC_Inquiry
Customer -right- UC_Pay
Customer -right- UC_PaymentStatus

Customer -right- UC_RequestRefund
Customer -right- UC_Notifications

' ============================================================
' Agent Associations
' ============================================================

Agent -right- UC_Login
Agent -right- UC_Balance
Agent -right- UC_WalletHistory
Agent -right- UC_CashDeposit

Agent -right- UC_BrowseBillers
Agent -right- UC_Inquiry
Agent -right- UC_AgentPayment
Agent -right- UC_PaymentStatus

' Agent cash deposits credit the identified customer wallet.
' Agent-assisted payments require an authorized agent.
' Commission credit is automatic conditional payment behavior,
' not a separate request initiated by the agent.

' ============================================================
' Administrator Associations
' ============================================================

Admin -right- UC_Login
Admin -right- UC_ManageBillers
Admin -right- UC_Configuration
Admin -right- UC_DailyTotals
Admin -right- UC_ReconciliationReport

' Administrator reconciliation-report access is proposed
' and remains subject to the final authorization policy.

' ============================================================
' Support Employee Associations
' ============================================================

Support -right- UC_Login
Support -right- UC_SearchPayment
Support -right- UC_BlockAccount
Support -right- UC_ReviewRefund
Support -right- UC_ReconciliationReport

' Support approval applies only to provisional FR-27 requests.
' Support does not authorize automatic failed-payment refunds.

' ============================================================
' External Biller Associations
' ============================================================

' ElectroCo and AquaCo provide live bill inquiries.
' TopUpNet's precise quote/inquiry contract remains unresolved.

UC_Inquiry -right- ElectroCo
UC_Inquiry -right- AquaCo

' Common biller interactions inherited by all required billers.

UC_Pay -right- Biller
UC_Outcome -right- Biller : response / status query
UC_Reconcile -right- Biller : settlement information

' TopUpNet additionally participates in asynchronous
' outcome resolution by calling PayLink's callback interface.

UC_Outcome -right- TopUpNet : asynchronous callback

' ============================================================
' External Notification Provider Association
' ============================================================

UC_Notifications -right- NotificationProvider

' The mock provider represents SMS, email and push delivery.
' It is external to PayLink's Notifications module.

' ============================================================
' Complete Functional Requirement Traceability
' ============================================================
'
' FR-1  [Must]   UC_Register
'                Customer registration with Basic verification.
'
' FR-2  [Should] UC_Verification
'                Verification upgrade; approval policy unresolved.
'
' FR-3  [Must]   UC_Balance, UC_WalletHistory
'                Separate available and held wallet balances.
'
' FR-4  [Must]   UC_CardTopUp, UC_CashDeposit
'                Simulated card and agent cash wallet funding.
'
' FR-5  [Must]   UC_CardTopUp, UC_CashDeposit, UC_Pay,
'                UC_Outcome, UC_FailedRefund, UC_AgentPayment
'                Immutable ledger entries for every wallet
'                balance movement. Balances derive from ledger.
'
' FR-6  [Must]   UC_ManageBillers
'                Add, edit and disable billers and services.
'
' FR-7  [Must]   UC_BrowseBillers
'                Active services and required input fields.
'
' FR-8  [Must]   UC_Inquiry
'                Review bill amount, fee and total before payment.
'
' FR-9  [Must]   UC_Pay, UC_Outcome, UC_PaymentStatus
'                Confirm and process wallet-funded payments.
'
' FR-10 [Must]   UC_Pay
'                Repeated idempotent requests return the
'                original payment result without duplicate charges.
'
' FR-11 [Must]   UC_Pay, UC_Outcome, UC_FailedRefund
'                Official eight-state, nine-transition lifecycle.
'
' FR-12 [Must]   UC_Pay, UC_Outcome, UC_FailedRefund
'                Hold before dispatch, capture on success,
'                release on confirmed failure.
'
' FR-13 [Must]   UC_Outcome, UC_PaymentStatus, UC_Reconcile
'                Unknown outcome, status queries and reconciliation.
'
' FR-14 [Must]   UC_Outcome
'                TopUpNet asynchronous callbacks.
'                Duplicate callbacks ignored and logged.
'
' FR-15 [Must]   Biller, ElectroCo, AquaCo, TopUpNet,
'                UC_Inquiry, UC_Pay, UC_Outcome
'                Required provider integration contracts.
'
' FR-16 [Must]   UC_Inquiry, UC_Pay, UC_Configuration
'                Fixed, percentage, tiered and promotional fees.
'                Runtime administrative editing remains Should.
'
' FR-17 [Should] UC_AgentPayment, UC_Pay, UC_Outcome
'                Agent-assisted payment and commission on completion.
'
' FR-18 [Must]   UC_Pay
'                Enforce single-payment and daily limits.
'                Return a clear rejection reason.
'
' FR-19 [Should] UC_Pay
'                More than five payments within sixty seconds
'                triggers a ten-minute account block.
'                Exact counting policy remains unresolved.
'
' FR-20 [Must]   UC_SearchPayment
'                Search by reference and inspect complete history.
'
' FR-21 [Should] UC_BlockAccount
'                Authorized support blocks and unblocks accounts.
'
' FR-22 [Must]   UC_Notifications
'                SMS and push on confirmed completion and failure.
'                Preserve appropriate customer-facing refusal reasons.
'
' FR-23 [Should] UC_Notifications
'                Three delivery retries, then Undelivered.
'
' FR-24 [Should] UC_Configuration
'                Edit fees and limits without redeployment.
'
' FR-25 [Must]   AuditConstraint
'                Audit every money movement and administrative action.
'
' FR-26 [Should] UC_Reconcile, UC_ReconciliationReport
'                Daily settlement comparison and discrepancy reports.
'
' FR-27 [Could]  UC_RequestRefund, UC_ReviewRefund
'                Provisional completed-payment refund request
'                submission and review only.
'                Financial execution remains unresolved.
'
' FR-28 [Could]  UC_DailyTotals
'                Daily payments, fees, commissions and failures.
'
' ============================================================
' Mandatory Business Rules and Design Constraints
' ============================================================
'
' BR-01: Basic daily limit    = 5,000 EGP.
'        Verified daily limit = 30,000 EGP.
'
' BR-02: Single-payment minimum = 5 EGP.
'        Single-payment maximum = 10,000 EGP.
'
' BR-03: Electricity and water fee = 2.50 EGP.
'
' BR-04: Mobile top-up fee = 1.5%, minimum 1 EGP.
'
' BR-05: Internet fee = 2 EGP up to and including 200 EGP,
'        otherwise 4 EGP.
'
' BR-06: Configurable zero-fee promotional period.
'
' BR-07: Agent commission = 40% of applicable service fee,
'        credited only after successful payment completion.
'
' BR-08: More than five payments in sixty seconds causes
'        a ten-minute account block.
'
' BR-09: Live biller request timeout = ten seconds.
'
' BR-10: Unknown payment status queries after one, five
'        and fifteen minutes; then await reconciliation.
'        Do not blindly resubmit the original payment.
'
' BR-11: Three notification retries, then Undelivered.
'
' BR-12: All monetary calculations use exact decimals.
'
' BR-13: Release held funds only after confirmed failure.
'
' BR-14: Business-rule values are configurable.
'
' Financial safeguards:
' - Immutable wallet ledger entries.
' - Exactly one hold per qualifying payment.
' - Atomic financial operations.
' - PostgreSQL row locking and concurrency safety.
' - No duplicate charges, captures, releases or commissions.
' - Separate immutable PaymentFinancialRecord for realized
'   platform fee income and agent commission expense.
'
' ============================================================
' Official Payment Lifecycle - Reference Constraint
' ============================================================
'
' Initiated    -> FundsHeld
' Initiated    -> Rejected
' FundsHeld    -> SentToBiller
' SentToBiller -> Completed
' SentToBiller -> Failed
' SentToBiller -> Unknown
' Unknown      -> Completed
' Unknown      -> Failed
' Failed       -> Refunded
'
' Final states: Completed, Rejected, Refunded.
'
' No additional states or transitions are permitted.
' Payment states are not actors or independent user goals.
'
' ============================================================
' Non-Functional Requirement Traceability
' ============================================================
'
' NFR-1 Correctness:
' UC_Pay, UC_Outcome, UC_FailedRefund, UC_CardTopUp,
' UC_CashDeposit and UC_AgentPayment.
' Zero double charges and zero negative wallet balances.
'
' NFR-2 Performance:
' UC_Pay and required biller interactions.
' 100 payments per second sustained for one minute.
'
' NFR-3 Resilience:
' Independent biller interactions and notification delivery.
' A biller outage must not stop other billers.
'
' NFR-4 Modifiability:
' Generalized Biller actor and provider-specific integrations.
' Adding a supported biller must affect only the Biller
' Integration module and configuration.
'
' NFR-5 Auditability:
' AuditConstraint and financial/administrative use cases.
' 100% of money movements include who, when and why.
'
' NFR-6 Testability:
' Cross-cutting requirement for testable business behavior.
' At least 70% domain line coverage under Section 3.3;
' above 70% for the final deliverable.
'
' These are design targets, not measured results.
' Phase 1 measurement expectations require instructor
' clarification because Sections 3.3 and 4 differ.
'
' ============================================================
' Important Unresolved or Provisional Decisions
' ============================================================
'
' - Completed-payment financial refund execution.
' - FR-27 request eligibility and repeated-request policy.
' - Agent-assisted payment funding wallet and authorization.
' - Verification evidence and approving role.
' - Payment limit basis: principal or total including fee.
' - Daily limit timezone and counted payment states.
' - Velocity rule counting policy.
' - Promotion overlap policy.
' - Monetary rounding mode.
' - Inquiry validity, reuse and partial-payment policies.
' - TopUpNet quote contract and final-callback deadline.
' - Absolute versus successive payment retry intervals.
' - Dispatch recovery when a FundsHeld payment cannot be sent.
' - Callback authentication and event identifier contracts.
' - Idempotency key retention and response replay semantics.
' - Email notification triggers and notification retry timing.
' - Additional notification following hold release.
' - Authoritative settlement evidence requirements.
' - Administrative and support permissions.
' - Daily financial reporting semantics.
'
' None of these decisions is silently approved by this diagram.
'
' ============================================================
' Static Design Review
' ============================================================
'
' [Checked] All external actors are outside the system boundary.
' [Checked] All use cases are inside one PayLink system boundary.
' [Checked] Internal services and databases are not actors.
' [Checked] Actor generalization points toward the parent Biller.
' [Checked] Include points toward mandatory reused behavior.
' [Checked] Extend points toward the base outcome use case.
' [Checked] Confirmed failure is the refund extension condition.
' [Checked] Inquiry and confirmation are not linked by a
'           chronological include or extend relationship.
' [Checked] FR-1 through FR-28 retain their original priorities.
' [Checked] Simulated wallet funding and mobile top-up are distinct.
' [Checked] Automatic failed-payment refunds require no approval.
' [Checked] FR-27 remains provisional and has no financial execution.
' [Checked] TopUpNet acceptance does not imply payment completion.
' [Checked] All three notification channels are supported.
' [Checked] Customer-facing failure reasons are preserved.
' [Checked] Official payment lifecycle remains unchanged.
' [Checked] NetCo is not presented as mandatory.
' [Checked] PlantUML syntax reviewed statically.
'
' Rendering and visual inspection remain necessary before
' accepting and committing this source file, as required
' by the augmented design methodology in Lab 5.
'
' ============================================================

@enduml
~~~~

</details>

## 6. Design use-case diagram correction

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Simplified the source; represented the full verification upgrade, removed unapproved administrator reconciliation access, introduced a dedicated TopUpNet asynchronous callback use case and made financial/administrative auditing a system-wide constraint.
- **Verdict** Accepted at source-review level. The five issues in [Entry 5](#5-design-use-case-diagram) were addressed while retaining requirement coverage and separation of automatic refunds from provisional FR-27.
- **Associated files** `docs/design/01-use-case.puml`.
- **Correction of** [Entry 5](#5-design-use-case-diagram).

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

I have reviewed your generated PayLink use-case diagram against the official student brief, requirements.md, the revised design foundation, and the UML principles taught in our labs.

The diagram covers the functional requirements, but I identified several issues involving completeness, readability, actor permissions, and UML modeling.

**2. Task**

Revise the PlantUML use-case diagram to correct the identified issues while preserving its functional requirement coverage and consistency with the revised design foundation.

**3. Input and Identified Issues**

Issue 1 — Excessive complexity:

The previous source contains 833 lines, 24 use cases and 15 note blocks. It includes extensive implementation details, repeated business rules, NFR documentation and architectural decisions.

A use-case diagram should primarily communicate external actors, system functionality and their relationships.

Simplify the diagram and significantly reduce unnecessary notes and repeated comments. Move implementation-level details conceptually to the upcoming class, sequence and ER diagrams or design README.

Do not remove necessary functionality merely to reduce the source length.

Issue 2 — Incomplete verification upgrade:

UC_Verification is named "Request Verification Upgrade", but FR-2 requires the customer account to become Verified following successful approval.

Rename or revise this use case to represent the complete verification upgrade capability.

Keep the verification evidence and approving role unresolved rather than inventing an approved actor.

Issue 3 — Unapproved actor permissions:

The Administrator is directly associated with viewing reconciliation reports, although this permission is identified as provisional in the design foundation.

Remove the unapproved association or explicitly identify its provisional status in the rendered diagram.

Review the remaining actor associations for similar authorization assumptions.

Issue 4 — Asynchronous callback representation:

TopUpNet inherits the Biller actor's association with Resolve Payment Outcome but also has a direct association with the same use case.

Represent the specialized asynchronous callback behavior more clearly through a dedicated Process Asynchronous Payment Callback use case associated with TopUpNet.

Ensure that callback processing is distinguishable from generic synchronous biller responses and that duplicate callbacks are ignored and logged.

Do not misuse include or extend relationships to represent chronological order.

Issue 5 — Audit constraint:

The system-wide audit constraint is connected only to the support payment-search use case, which may incorrectly imply that its scope is limited to that functionality.

Represent FR-25 as a clearly system-wide constraint applying to all money movements and administrative actions.

**4. Constraints**

- Use valid PlantUML and formal UML use-case notation.
- Preserve one PayLink system boundary and correctly positioned external actors.
- Preserve coverage of FR-1 through FR-28 and their original priorities.
- Keep all three required billers: ElectroCo, AquaCo and TopUpNet.
- Preserve correct actor generalization.
- Keep simulated wallet funding separate from mobile top-up payments.
- Preserve appropriate include and extend semantics and arrow directions.
- Keep previously reviewed bill inquiry or quote as a payment precondition rather than requiring another inquiry during confirmation.
- Keep automatic failed-payment refunds separate from provisional FR-27 completed-payment refund requests.
- Do not require support approval for automatic failed-payment refunds.
- Do not introduce completed-payment financial refund execution.
- Preserve mandatory SMS and push outcome notifications and support for email.
- Represent important business constraints concisely without turning the use-case diagram into an implementation specification.
- Keep detailed implementation choices out of the rendered diagram unless necessary to understand a functional requirement.
- Keep a concise FR-1 through FR-28 traceability section in PlantUML comments.
- Use logical grouping and a clean layout suitable for academic submission.
- Do not silently approve unresolved requirements or authorization decisions.
- Do not generate any other diagrams or modify repository files.

**5. Expected Output**

Return only the complete corrected PlantUML source code, beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/01-use-case.puml

Before returning the code, verify the actor associations, system boundary, UML relationships, functional requirement coverage, provisional functionality and syntax.

The revised diagram must be significantly cleaner and easier to understand while preserving its functional completeness.

Do not claim that the diagram has been rendered or tested unless rendering or testing has actually been performed.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/01-use-case.puml
' Diagram: Use-Case Diagram (Revised)
' Baseline: Human-reviewed Design Foundation, Revision 2
' Sources: Official Student Brief, requirements.md, Team Alignment
' UML guidance: Labs 1, 2 and 5

title PayLink - Use-Case Diagram

left to right direction

skinparam shadowing false
skinparam packageStyle rectangle
skinparam defaultFontSize 12

' ==================== Human Actors ====================

actor Customer as Customer
actor Agent as Agent
actor Administrator as Admin
actor "Support Employee" as Support

' ==================== System Boundary ====================

rectangle "PayLink System" {

    package "Accounts and Wallet" {

        usecase "Register Customer" as UC_Register
        usecase "Authenticate User" as UC_Login
        usecase "Upgrade Account to\nVerified [Should]" as UC_Verification
        usecase "View Available and\nHeld Wallet Balances" as UC_Balance
        usecase "View Wallet\nTransaction History" as UC_History
        usecase "Fund Wallet Using\nSimulated Card" as UC_CardTopUp
        usecase "Fund Customer Wallet\nThrough Agent Cash Deposit" as UC_CashDeposit

        note bottom of UC_Verification
            Successful approval upgrades
            the account to Verified.
            Verification evidence and
            approving role remain unresolved.
        end note
    }

    package "Bill Inquiry and Payment Processing" {

        usecase "Browse Biller Services\nand Required Inputs" as UC_Browse
        usecase "Inquire and Review\nBill Amount, Fee and Total" as UC_Inquiry
        usecase "Confirm and Pay Bill or\nMobile Top-up From Wallet" as UC_Pay
        usecase "Pay on Behalf of\nCustomer [Should]" as UC_AgentPay
        usecase "View Payment Status" as UC_Status

        usecase "Resolve Payment Outcome" as UC_Outcome
        usecase "Process Asynchronous\nPayment Callback" as UC_Callback
        usecase "Automatically Refund\nFailed Payment (Release Hold)" as UC_FailedRefund

        ' Agent-assisted payments reuse mandatory payment behavior.
        UC_AgentPay ..> UC_Pay : <<include>>

        ' Automatic hold release occurs only on confirmed failure.
        UC_FailedRefund ..> UC_Outcome : <<extend>>\n[Confirmed failure]
        UC_FailedRefund ..> UC_Callback : <<extend>>\n[New confirmed failure]

        note bottom of UC_Pay
            Preconditions:
            Authenticated, authorized requester
            and previously reviewed inquiry or quote.

            Enforce payment limits, idempotency,
            fraud checks and fund reservation.
        end note

        note bottom of UC_Outcome
            Extension point: confirmed failure.

            Timeout results in Unknown.
            Retain funds, re-query status,
            then await reconciliation.

            Never refund Unknown automatically.
        end note

        note bottom of UC_Callback
            Extension point: new confirmed failure.

            TopUpNet acceptance is not completion.
            Duplicate callbacks are ignored
            and logged.
        end note

        ' FR-17: Credit 40% of the applicable service fee
        ' to the agent wallet only on successful completion.
        ' Agent funding wallet and authorization remain unresolved.

        ' Inquiry and confirmation are separate use cases.
        ' Payment requires a previously reviewed inquiry or quote,
        ' not a mandatory repetition of the inquiry operation.

        ' Failed-payment refunds are automatic and mandatory
        ' when failure is confirmed. No approval is required.

        ' Mobile top-up through TopUpNet is a biller payment,
        ' not a funding operation for the PayLink wallet.
    }

    package "Administration" {

        usecase "Manage Billers\nand Services" as UC_ManageBillers
        usecase "Configure Fees, Promotions\nand Limits [Should]" as UC_Configuration
        usecase "View Daily Payment and\nFinancial Totals [Could]" as UC_DailyTotals

        ' FR-16 fee and promotion behavior remains Must.
        ' Runtime administrative configuration is Should (FR-24).
    }

    package "Customer Support" {

        usecase "Search Payments and\nView Full History" as UC_SearchPayment
        usecase "Block or Unblock\nAccounts [Should]" as UC_BlockAccount

        usecase "Request Refund for\nCompleted Payment\n[Could - Provisional]" as UC_RequestRefund
        usecase "Approve or Reject\nRefund Request\n[Could - Provisional]" as UC_ReviewRefund

        note bottom of UC_ReviewRefund
            FR-27: Request review only.
            Approval does not execute a refund.
            The payment remains Completed.
        end note
    }

    package "Notifications" {

        usecase "Deliver Payment\nOutcome Notifications" as UC_Notify

        note bottom of UC_Notify
            SMS and push on completion or failure.
            Support email and message templates.
            Include clear failure reasons.

            Three delivery retries, then
            Undelivered [Should].
        end note

        ' Notifications do not alter financial outcomes.
        ' Email delivery triggers and retry intervals remain open.
        ' Unknown does not generate a definitive outcome message.
    }

    package "Reconciliation" {

        usecase "Reconcile Daily Biller\nSettlements [Should]" as UC_Reconcile
        usecase "View Reconciliation Reports\nand Discrepancies [Should]" as UC_ReconciliationReport

        ' Reconciliation runs automatically.
        ' Authoritative evidence may resolve Unknown payments.
        ' Inconsistent final outcomes are flagged for review.
    }

    ' System-wide constraint, deliberately not attached
    ' to an individual use case.

    note "System-wide financial and audit constraints\n\n- Every balance change is recorded in an immutable ledger.\n- Every money movement and administrative action is audited.\n- Audit records identify who, when and why.\n- Exact-decimal amounts and valid payment transitions apply." as SystemConstraint
}

' ==================== External System Actors ====================

actor Biller as Biller
actor ElectroCo as ElectroCo
actor AquaCo as AquaCo
actor TopUpNet as TopUpNet

actor "Mock Notification\nProvider" as NotificationProvider

' Specialized billers inherit common Biller interactions.

Biller <|-- ElectroCo
Biller <|-- AquaCo
Biller <|-- TopUpNet

' NetCo is optional and excluded from the required actor set.

' ==================== Customer Associations ====================

Customer -right- UC_Register
Customer -right- UC_Login
Customer -right- UC_Verification
Customer -right- UC_Balance
Customer -right- UC_History
Customer -right- UC_CardTopUp
Customer -right- UC_CashDeposit

Customer -right- UC_Browse
Customer -right- UC_Inquiry
Customer -right- UC_Pay
Customer -right- UC_Status

Customer -right- UC_RequestRefund
Customer -right- UC_Notify

' ==================== Agent Associations ====================

Agent -right- UC_Login
Agent -right- UC_CashDeposit
Agent -right- UC_Browse
Agent -right- UC_Inquiry
Agent -right- UC_AgentPay

' Agents confirm customer cash deposits and perform
' authorized customer-assisted payments.
' Additional wallet-access permissions remain unapproved.

' ==================== Administrator Associations ====================

Admin -right- UC_Login
Admin -right- UC_ManageBillers
Admin -right- UC_Configuration
Admin -right- UC_DailyTotals

' Administrator access to reconciliation reports is not
' included because its authorization remains unresolved.

' ==================== Support Associations ====================

Support -right- UC_Login
Support -right- UC_SearchPayment
Support -right- UC_BlockAccount
Support -right- UC_ReviewRefund
Support -right- UC_ReconciliationReport

' Support reviews reconciliation discrepancies as described
' in the official brief, Section 2.7, hard case 7.
' Support approval applies only to provisional FR-27 requests.

' ==================== Biller Associations ====================

UC_Inquiry -right- ElectroCo
UC_Inquiry -right- AquaCo

UC_Pay -right- Biller
UC_Outcome -right- Biller : response / status query
UC_Reconcile -right- Biller : settlement information

UC_Callback -right- TopUpNet : asynchronous callback

' TopUpNet has a dedicated callback interaction.
' New definitive callback outcomes follow the official
' payment lifecycle and common financial safety rules.
' Its proposed mobile top-up quote contract remains open.

' ==================== Notification Associations ====================

UC_Notify -right- NotificationProvider

' Provider supports simulated SMS, email and push delivery.

' ==================== Functional Requirements Traceability ====================
'
' FR-1  [Must]   UC_Register
'                Registration with Basic verification.
'
' FR-2  [Should] UC_Verification
'                Successful upgrade to Verified.
'
' FR-3  [Must]   UC_Balance, UC_History
'                Available/held balances and transaction history.
'
' FR-4  [Must]   UC_CardTopUp, UC_CashDeposit
'                Simulated wallet funding.
'
' FR-5  [Must]   SystemConstraint
'                Ledger-based accounting for all wallet movements.
'
' FR-6  [Must]   UC_ManageBillers
'                Add, edit and disable billers and services.
'
' FR-7  [Must]   UC_Browse
'                Available services and required input fields.
'
' FR-8  [Must]   UC_Inquiry
'                Bill amount, service fee and total review.
'
' FR-9  [Must]   UC_Pay, UC_Outcome, UC_Callback, UC_Status
'                Wallet-funded payment processing and outcomes.
'
' FR-10 [Must]   UC_Pay
'                Idempotent requests return the original result.
'
' FR-11 [Must]   UC_Pay, UC_Outcome, UC_Callback, UC_FailedRefund
'                Eight official states and nine allowed transitions.
'
' FR-12 [Must]   UC_Pay, UC_FailedRefund
'                Hold before submission; release on confirmed failure.
'
' FR-13 [Must]   UC_Outcome, UC_Status, UC_Reconcile
'                Unknown outcomes, status queries and reconciliation.
'
' FR-14 [Must]   UC_Callback
'                Asynchronous TopUpNet callbacks and deduplication.
'
' FR-15 [Must]   Biller, ElectroCo, AquaCo, TopUpNet,
'                UC_Inquiry, UC_Pay, UC_Outcome, UC_Callback
'                Required biller integrations.
'
' FR-16 [Must]   UC_Inquiry, UC_Pay
'                Fixed, percentage, tiered and promotional fees.
'
' FR-17 [Should] UC_AgentPay, UC_Outcome, UC_Callback
'                Agent-assisted payments and commission on completion.
'
' FR-18 [Must]   UC_Pay
'                Single-payment and daily limits with rejection reasons.
'
' FR-19 [Should] UC_Pay
'                Velocity checks and temporary account blocking.
'
' FR-20 [Must]   UC_SearchPayment
'                Payment search and complete history.
'
' FR-21 [Should] UC_BlockAccount
'                Authorized support blocking and unblocking.
'
' FR-22 [Must]   UC_Notify
'                SMS and push on completion and confirmed failure.
'
' FR-23 [Should] UC_Notify
'                Three retries, then Undelivered.
'
' FR-24 [Should] UC_Configuration
'                Runtime fee and limit configuration.
'
' FR-25 [Must]   SystemConstraint
'                System-wide financial and administrative auditing.
'
' FR-26 [Should] UC_Reconcile, UC_ReconciliationReport
'                Daily reconciliation and discrepancy reporting.
'
' FR-27 [Could]  UC_RequestRefund, UC_ReviewRefund
'                Provisional request submission and review only.
'
' FR-28 [Could]  UC_DailyTotals
'                Daily payments, fees, commissions and failures.
'
' ==================== Design Clarifications ====================
'
' - Unmarked functional use cases represent Must requirements
'   or supporting behavior derived from the official brief.
' - Authentication is required by Section 2.2 of the brief.
' - Fraud checks include the Should-priority velocity rule.
' - Automatic failed-payment refunds follow Failed -> Refunded.
' - Completed, Rejected and Refunded remain final payment states.
' - FR-27 does not introduce financial refund execution.
' - Operations, finance, compliance and security responsibilities
'   are represented through auditing, reporting, reconciliation
'   and support functionality without introducing new roles.
' - Remaining authorization and business-rule ambiguities retain
'   their unresolved status in the design foundation.
' - Detailed accounting, concurrency, state transitions,
'   integration contracts, NFRs and database constraints belong
'   in the subsequent diagrams and design README.
'
' Review status: Static source and UML consistency review only.
' Rendering and visual inspection have not been performed.

@enduml
~~~~

</details>

## 7. Design domain class diagram

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated the domain class model with entities, value objects, multiplicities, derived wallet balances, payment lifecycle and relevant design-pattern participants.
- **Verdict** Fixed in [Entry 8](#8-design-domain-class-diagram-correction). Notification depended on its gateway; the biller gateway returned a PayLink-specific inquiry and did not clearly identify principal-only submission; application request identity was composed within Payment; current-state ownership was unclear; reconciliation only modeled discrepancies; and commission calculation lacked a clear owner.
- **Associated files** `docs/design/02-domain-class.puml`.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

You are a software architect assisting with the PayLink Phase 1 Design Pack.

I have reviewed and accepted the revised use-case diagram at the source-code level. We will now generate the second required diagram: the domain class diagram.

Use the corrected Design Foundation Revision 2 and the revised use-case diagram as the working design baseline. Decisions marked provisional or unresolved must retain their status.

Follow the UML modeling principles taught in Lab 1, structured prompting from Lab 2, and augmented design methodology from Lab 5.

**2. Task**

Generate a complete, readable UML domain class diagram for PayLink using PlantUML.

The diagram must represent the important domain entities, value objects, enumerations, operations, relationships, multiplicities and relevant design abstractions necessary to support the system requirements.

It will serve as the structural foundation for the subsequent sequence, state and database ER diagrams.

**3. Input**

Use the following existing sources:

- Official PayLink student brief.
- requirements.md, including FR-1 through FR-28, acceptance criteria, business rules and NFRs.
- Team alignment document.
- Initial design foundation.
- Corrected Design Foundation Revision 2.
- Revised use-case diagram.
- Labs 1, 2 and 5.

Consider the following domain classes, organized according to the established business modules:

Accounts and Wallet:

- UserAccount
- Wallet
- LedgerEntry
- WalletTopUp
- FundHold

Biller Catalog:

- ServiceCategory
- Biller
- BillerService

Payment Processing:

- BillInquiry
- Payment
- PaymentStateChange
- PaymentRetry
- RefundRequest (provisional FR-27)

Biller Integration:

- BillerOutcome
- BillerCallbackRecord
- BillerGateway
- ElectroCoAdapter
- AquaCoAdapter
- TopUpNetAdapter

Fees and Commissions:

- FeeRule
- Promotion
- PaymentFinancialRecord
- FeeStrategy and its appropriate implementations

Fraud Checks:

- LimitRule
- FraudRule and its appropriate implementations

Notifications:

- Notification
- NotificationTemplate
- NotificationGateway

Reconciliation:

- SettlementRecord
- ReconciliationReport
- ReconciliationDiscrepancy

Cross-cutting concepts:

- AuditRecord
- Money
- PaymentRequestIdentity (application-level value object)

Consider the relevant enumerations, including PaymentStatus, Role, VerificationLevel, LedgerMovementType, NotificationChannel, NotificationStatus and RefundRequestStatus.

These are candidate classes from the corrected design foundation. Include the important domain concepts, but do not blindly include every infrastructure or implementation class if it does not belong in a domain class diagram.

**4. Constraints**

General UML requirements:

- Use valid PlantUML class diagram syntax.
- Use meaningful class names, attributes, data types and business operations.
- Use visibility notation where appropriate: private attributes and public business operations.
- Use association, composition, aggregation, generalization, dependency and interface realization only where their semantics are correct.
- Specify multiplicities at both ends of important structural associations.
- Label association roles when multiple relationships exist between the same classes.
- Do not introduce inheritance or composition merely to demonstrate UML notation.
- Group related classes into packages corresponding to their business responsibilities.
- Keep the diagram readable and suitable for academic submission.

Architecture requirements:

- Preserve NestJS with JavaScript, PostgreSQL and a modular monolith following hexagonal architecture principles.
- Preserve the eight proposed business modules.
- Keep the domain model independent of NestJS controllers, HTTP protocols, SQL queries and database implementation details.
- Represent interfaces as conceptual UML contracts suitable for JavaScript; do not assume TypeScript implementation.
- Clearly distinguish domain entities, value objects, application-level concepts and relevant interfaces using appropriate stereotypes or packages.
- Preserve the six selected design patterns: Adapter, Factory, Strategy, State, Chain of Responsibility and Observer.
- Represent relevant pattern participants where they clarify the design. Do not force every pattern implementation into the domain class diagram; remaining participants can be documented in the design README or represented in subsequent diagrams.

Domain relationship requirements:

- A customer or agent has exactly one wallet under the proposed account model. Staff-only accounts have none. The general UserAccount-to-Wallet multiplicity must reflect this conditional invariant.
- Each wallet belongs to exactly one user account.
- A wallet can have zero or many immutable ledger entries.
- Wallet balances must be derived from ledger entries, not independently editable attributes.
- A payment has exactly one customer, one initiating actor, one paying wallet and one biller service.
- A payment may optionally involve one agent.
- Distinguish the customer, initiating actor, agent and paying wallet relationships explicitly.
- Keep the agent-assisted funding wallet policy unresolved.
- A payment references one bill inquiry or quote under the proposed workflow.
- Mark the single-use inquiry policy as a proposed design decision.
- A payment has at most one FundHold. Rejected payments must not have a hold.
- A FundHold belongs to exactly one payment and one wallet.
- A hold can be captured or released once, never both.
- A payment has one or more lifecycle history records, including its initial state record.
- A payment may have zero or many retry records.
- A callback record may reference zero or one payment because invalid or unmatched callbacks must also be recordable.
- A completed payment has exactly one PaymentFinancialRecord; other payment states have none.
- Agent commission expense must correspond to the appropriate agent wallet ledger credit when a positive commission is payable.
- A payment may generate multiple notifications.
- A notification uses a channel-specific template and retains its rendered message.
- Preserve the relationships between billers, services, service categories, fee rules, promotions and settlement records.
- Reconciliation discrepancies must allow unmatched local payments or settlement records where appropriate.
- Financial and audit records must remain available after account or biller deactivation. Do not imply unrestricted cascading deletion through inappropriate composition.

Financial and lifecycle requirements:

- Use a Money value object or equivalent exact-decimal representation.
- Do not use float or double for monetary values.
- Preserve immutable ledger entries and financial records.
- Represent available and held balance movements consistently.
- Include fee income recognition and agent commission accounting through PaymentFinancialRecord.
- Do not introduce an artificial platform customer or platform wallet.
- Preserve request idempotency using PaymentRequestIdentity or clearly equivalent application-level metadata.
- Preserve normalized biller refusal reasons throughout payment history and notifications.
- Payment must expose controlled state-transition operations rather than an unrestricted public status setter.
- PaymentStatus must contain exactly these eight values: Initiated, FundsHeld, SentToBiller, Completed, Failed, Unknown, Rejected and Refunded.
- Completed, Rejected and Refunded remain final.
- Preserve the nine transitions defined in Section 2.5 of the official brief.
- Do not introduce Accepted, Pending or Processing as additional payment states.
- TopUpNet acceptance is not final success.
- Unknown payments must retain held funds until an authoritative outcome is established.
- RefundRequest must remain a separate provisional entity with Pending, Approved and Rejected request statuses.
- RefundRequest approval must not modify the original Completed payment or execute a financial refund.

Notification requirements:

- Support SMS, email and push.
- SMS and push are mandatory on payment completion and confirmed failure.
- Support message templates and three delivery retries.
- Notification failure must not reverse the payment.
- Do not mix notification delivery statuses with payment statuses.

Scope and readability:

- Do not generate a database ER diagram disguised as a UML class diagram.
- Avoid unnecessary getters, setters, DTOs, controllers and repository implementation classes.
- Use meaningful business operations instead of listing generic CRUD methods everywhere.
- Do not repeat the excessive documentation problem identified in the initial use-case diagram.
- Use concise notes only for important constraints that cannot be represented directly through UML.
- Keep unresolved requirements explicitly marked.
- Include concise FR traceability in source comments.
- Do not generate implementation code or modify any repository files.

**5. Expected Output**

Return only one complete PlantUML class diagram source code block beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/02-domain-class.puml

Before returning the source, verify:

1. Class responsibilities and attributes.
2. Correct relationship types.
3. Correct multiplicities at both ends.
4. Proper interface realization and inheritance directions.
5. Consistency with the corrected design foundation.
6. Consistency with the accepted use-case diagram.
7. Financial accounting and payment lifecycle invariants.
8. Separation between domain and infrastructure concepts.
9. Functional requirement traceability.
10. Readability and PlantUML syntax.

Do not claim that the diagram has been rendered or tested unless rendering or testing has actually been performed.

Do not generate any other diagrams at this stage.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/02-domain-class.puml
' Diagram: UML Domain Class Diagram
' Baseline: Design Foundation Revision 2 and accepted use-case diagram
' Sources: Official Student Brief, requirements.md, Team Alignment
' UML guidance: Labs 1, 2 and 5
'
' Entity references are represented through labeled associations
' rather than duplicating every foreign key as a class attribute.
' Interfaces represent conceptual JavaScript contracts.
' Provisional decisions remain subject to approval.

title PayLink - Domain Class Diagram

skinparam shadowing false
skinparam packageStyle rectangle
skinparam classAttributeIconSize 0
skinparam defaultFontSize 12

hide empty members

' ==================== 1. Accounts and Wallet ====================

package "Accounts and Wallet" {

    class UserAccount <<entity>> {
        - id: UUID
        - identifier: String
        - role: Role
        - verificationLevel: VerificationLevel
        - manualBlocked: Boolean
        - blockedUntil: DateTime [0..1]
        - createdAt: DateTime
        --
        + upgradeVerification(): void
        + blockManually(): void
        + unblockManually(): void
        + blockTemporarily(until: DateTime): void
        + isBlocked(): Boolean
    }

    enum Role {
        Customer
        Agent
        Administrator
        Support
    }

    enum VerificationLevel {
        Basic
        Verified
    }

    class Wallet <<entity>> {
        - id: UUID
        - currency: String
        - /availableBalance: Money
        - /heldBalance: Money
        --
        + getAvailableBalance(): Money
        + getHeldBalance(): Money
        + hasSufficientFunds(amount: Money): Boolean
        + holdFunds(amount: Money): void
        + captureFunds(hold: FundHold): void
        + releaseFunds(hold: FundHold): void
        + creditFunds(amount: Money): void
    }

    class LedgerEntry <<immutable entity>> {
        - id: UUID
        - operationKey: String
        - movementType: LedgerMovementType
        - amount: Money
        - availableDelta: Money
        - heldDelta: Money
        - transactionReference: String
        - createdAt: DateTime
    }

    enum LedgerMovementType {
        WalletTopUp
        FundHold
        HoldCapture
        HoldRelease
        CommissionCredit
    }

    class WalletTopUp <<entity>> {
        - id: UUID
        - reference: String
        - amount: Money
        - method: TopUpMethod
        - status: TopUpStatus
        - createdAt: DateTime
        --
        + confirm(): void
        + reject(): void
    }

    enum TopUpMethod {
        SimulatedCard
        AgentCash
    }

    enum TopUpStatus {
        Pending
        Confirmed
        Rejected
    }

    class FundHold <<entity>> {
        - id: UUID
        - amount: Money
        - status: HoldStatus
        - createdAt: DateTime
        - resolvedAt: DateTime [0..1]
        --
        + capture(): void
        + release(): void
        + isActive(): Boolean
    }

    enum HoldStatus {
        Active
        Captured
        Released
    }

    UserAccount "1" -- "0..1" Wallet : owns
    Wallet "1" -- "0..*" LedgerEntry : records
    Wallet "1" -- "0..*" WalletTopUp : receives
    Wallet "1" -- "0..*" FundHold : reserves
    UserAccount "0..1" -- "0..*" WalletTopUp : confirming agent
    WalletTopUp "0..1" -- "0..*" LedgerEntry : funding movements

    note bottom of Wallet
        Customers and agents each own exactly one wallet.
        Staff-only accounts own none.

        Available and held balances are derived
        from immutable ledger entries.
        Neither balance may become negative.
    end note

    note bottom of FundHold
        A hold may be captured or released once,
        never both.
    end note

    ' Verification evidence and approving role remain unresolved.
    ' Manual and temporary account blocking are independent.
    ' Ledger movement rules:
    ' WalletTopUp:      available +A, held 0
    ' FundHold:         available -A, held +A
    ' HoldCapture:     available 0,  held -A
    ' HoldRelease:     available +A, held -A
    ' CommissionCredit: available +C, held 0
    '
    ' Wallet operations append ledger movements.
    ' They do not directly overwrite stored balances.
}

' ==================== 2. Biller Catalog ====================

package "Biller Catalog" {

    class ServiceCategory <<entity>> {
        - id: UUID
        - name: String
        - active: Boolean
        --
        + enable(): void
        + disable(): void
    }

    class Biller <<entity>> {
        - id: UUID
        - code: String
        - name: String
        - adapterCode: String
        - active: Boolean
        --
        + enable(): void
        + disable(): void
    }

    class BillerService <<entity>> {
        - id: UUID
        - name: String
        - requiredInputFields: List<String>
        - minAmount: Money [0..1]
        - maxAmount: Money [0..1]
        - active: Boolean
        --
        + validateInput(values: Map): Boolean
        + validateAmount(amount: Money): Boolean
        + enable(): void
        + disable(): void
    }

    Biller "1" -- "0..*" BillerService : offers
    ServiceCategory "1" -- "0..*" BillerService : categorizes

    ' Disabling a biller or service prevents new transactions.
    ' Historical records and pending outcome resolution are retained.
}

' ==================== 3. Payment Processing ====================

package "Payment Processing" {

    class BillInquiry <<entity>> {
        - id: UUID
        - accountReference: String
        - billAmount: Money
        - quotedFee: Money
        - totalAmount: Money
        - customerName: String [0..1]
        - createdAt: DateTime
        - expiresAt: DateTime [0..1]
        --
        + isValid(at: DateTime): Boolean
        + calculateTotal(): Money
    }

    class Payment <<entity>> {
        - id: UUID
        - reference: String
        - billAmount: Money
        - serviceFee: Money
        - totalAmount: Money
        - commissionAmount: Money
        - feeRuleVersion: String
        - status: PaymentStatus
        - billerReference: String [0..1]
        - failureReasonCode: String [0..1]
        - failureMessage: String [0..1]
        - createdAt: DateTime
        - completedAt: DateTime [0..1]
        --
        + holdFunds(): void
        + markSent(): void
        + complete(outcome: BillerOutcome): void
        + fail(outcome: BillerOutcome): void
        + markUnknown(): void
        + reject(reason: String): void
        + refund(): void
        + isFinal(): Boolean
    }

    enum PaymentStatus {
        Initiated
        FundsHeld
        SentToBiller
        Completed
        Failed
        Unknown
        Rejected
        Refunded
    }

    class PaymentStateChange <<immutable entity>> {
        - id: UUID
        - previousState: PaymentStatus [0..1]
        - newState: PaymentStatus
        - reasonCode: String [0..1]
        - reason: String
        - customerMessage: String [0..1]
        - providerErrorCode: String [0..1]
        - createdAt: DateTime
    }

    class PaymentRetry <<entity>> {
        - id: UUID
        - attemptNumber: Integer
        - scheduledAt: DateTime
        - executedAt: DateTime [0..1]
        - result: BillerOutcome [0..1]
        --
        + schedule(at: DateTime): void
        + recordResult(outcome: BillerOutcome): void
    }

    class RefundRequest <<provisional entity>> {
        - id: UUID
        - requestReason: String
        - status: RefundRequestStatus
        - requestedAt: DateTime
        - reviewedAt: DateTime [0..1]
        - reviewComment: String [0..1]
        --
        + submit(): void
        + approve(reviewer: UserAccount): void
        + reject(reviewer: UserAccount): void
        + isPending(): Boolean
    }

    enum RefundRequestStatus {
        Pending
        Approved
        Rejected
    }

    class PaymentRequestIdentity <<application value object>> {
        - initiatedById: UUID
        - idempotencyKey: String
        - requestFingerprint: String
        --
        + matchesRequest(fingerprint: String): Boolean
    }

    interface PaymentState {
        + transition(event: String): PaymentStatus
        + isFinal(): Boolean
    }

    Payment "1" *-- "1..*" PaymentStateChange : lifecycle history
    Payment "1" -- "0..*" PaymentRetry : status queries
    Payment "1" -- "0..*" RefundRequest : refund requests
    BillInquiry "1" -- "0..1" Payment : confirmed quote
    Payment "1" *-- "1" PaymentRequestIdentity : request identity

    ' State pattern: Payment delegates state-dependent behavior.
    Payment ..> PaymentState : delegates transition rules

    note right of Payment
        Total = bill amount + service fee.

        Completed, Rejected and Refunded are final.
        Unknown retains held funds.
        TopUpNet acceptance is not completion.

        State changes and related financial
        movements are coordinated atomically.
    end note

    note bottom of BillInquiry
        Single-use inquiry policy is proposed.
        Quote expiry, reuse and TopUpNet's
        quote contract remain unresolved.
    end note

    note bottom of RefundRequest
        FR-27 [Could - Provisional]

        Only concerns completed payments.
        Support approval records a decision,
        not a financial refund.

        The original payment remains Completed.
    end note

    ' Official payment transitions - Section 2.5:
    ' Initiated    -> FundsHeld
    ' Initiated    -> Rejected
    ' FundsHeld    -> SentToBiller
    ' SentToBiller -> Completed
    ' SentToBiller -> Failed
    ' SentToBiller -> Unknown
    ' Unknown      -> Completed
    ' Unknown      -> Failed
    ' Failed       -> Refunded
    '
    ' PaymentState implementations enforce only these transitions.
    ' Individual concrete state classes are omitted for readability.
    '
    ' Payment.refund() exclusively represents Failed -> Refunded.
    ' PaymentStateChange includes the initial Initiated record,
    ' whose previousState is absent.
    '
    ' PaymentRequestIdentity is application metadata persisted
    ' alongside the payment, not a separate business entity.
    ' Its initiator must match the Payment initiating actor.
    ' Same actor/key and different fingerprint is a conflict.
    '
    ' Retry intervals: 1, 5 and 15 minutes.
    ' Absolute versus successive timing remains unresolved.
}

' ==================== 4. Biller Integration ====================

package "Biller Integration" {

    class BillerOutcome <<value object>> {
        - outcomeType: BillerOutcomeType
        - billerReference: String [0..1]
        - providerErrorCode: String [0..1]
        - reasonCode: String [0..1]
        - customerMessage: String [0..1]
        - occurredAt: DateTime
        --
        + isDefinitive(): Boolean
    }

    enum BillerOutcomeType {
        Confirmed
        Refused
        Accepted
        Indeterminate
    }

    class BillerCallbackRecord <<entity>> {
        - id: UUID
        - externalEventId: String [0..1]
        - externalReference: String [0..1]
        - outcome: BillerOutcome [0..1]
        - processingResult: String
        - receivedAt: DateTime
        --
        + recordProcessingResult(result: String): void
    }

    interface BillerGateway {
        + inquire(service: BillerService, inputs: Map): BillInquiry
        + submitPayment(reference: String, inquiry: BillInquiry, amount: Money): BillerOutcome
        + queryStatus(reference: String): BillerOutcome
    }

    class ElectroCoAdapter <<adapter>>
    class AquaCoAdapter <<adapter>>
    class TopUpNetAdapter <<adapter>>

    ' Adapter pattern: concrete adapters realize a common port.
    ElectroCoAdapter ..|> BillerGateway
    AquaCoAdapter ..|> BillerGateway
    TopUpNetAdapter ..|> BillerGateway

    BillerGateway ..> BillerOutcome : returns
    BillerCallbackRecord ..> BillerOutcome : records

    ' Factory pattern: BillerAdapterFactory resolves the correct
    ' gateway using the configured adapter code.
    ' Factory implementation is omitted from this domain diagram.
    '
    ' ElectroCo: REST JSON, synchronous confirmation.
    ' AquaCo: SOAP-style XML, normalized refusal reasons.
    ' TopUpNet: REST JSON, acceptance followed by callbacks.
    '
    ' TopUpNet inquiry/quote and status-query contracts remain open.
    ' Callback authentication and deduplication fields are unresolved.
    ' Duplicate callbacks are ignored financially and logged.
    '
    ' BillerOutcomeType is not PaymentStatus.
    ' Provider protocols remain confined to integration adapters.
    ' NetCo is optional and excluded from the required adapter set.
}

' ==================== 5. Fees and Commissions ====================

package "Fees and Commissions" {

    class FeeRule <<entity>> {
        - id: UUID
        - version: String
        - strategyType: String
        - configuredValues: Map
        --
        + calculateFee(amount: Money): Money
        + validateConfiguration(): Boolean
    }

    class Promotion <<entity>> {
        - id: UUID
        - startDate: DateTime
        - endDate: DateTime
        - active: Boolean
        --
        + isApplicable(at: DateTime): Boolean
    }

    class PaymentFinancialRecord <<immutable entity>> {
        - id: UUID
        - grossFeeIncome: Money
        - commissionExpense: Money
        - /netFeeIncome: Money
        - recordedAt: DateTime
        --
        + calculateNetFeeIncome(): Money
    }

    interface FeeStrategy {
        + calculate(amount: Money): Money
    }

    class FixedFeeStrategy <<strategy>> {
        - fixedFee: Money
    }

    class PercentageFeeStrategy <<strategy>> {
        - percentage: Decimal
        - minimumFee: Money
    }

    class TieredFeeStrategy <<strategy>> {
        - threshold: Money
        - lowerTierFee: Money
        - upperTierFee: Money
    }

    class ZeroFeeStrategy <<strategy>>

    FixedFeeStrategy ..|> FeeStrategy
    PercentageFeeStrategy ..|> FeeStrategy
    TieredFeeStrategy ..|> FeeStrategy
    ZeroFeeStrategy ..|> FeeStrategy

    FeeRule ..> FeeStrategy : delegates calculation
    Promotion ..> ZeroFeeStrategy : applies

    note bottom of PaymentFinancialRecord
        Exactly one record per Completed payment.
        No record for other payment states.

        Net income = gross fee - commission expense.
        Positive commission requires a matching
        agent-wallet ledger credit.

        No platform wallet or artificial user.
    end note

    ' Fixed fees: electricity and water = 2.50 EGP.
    ' Percentage fee: mobile = 1.5%, minimum 1 EGP.
    ' Tiered internet fee: 2 EGP up to 200 EGP, otherwise 4 EGP.
    ' Active applicable promotion: zero fee.
    ' Commission: 40% of applicable service fee on completion.
    '
    ' Fee rules and promotional settings are configurable.
    ' Promotion overlap and monetary rounding remain unresolved.
}

' ==================== 6. Fraud Checks ====================

package "Fraud Checks" {

    class LimitRule <<entity>> {
        - id: UUID
        - version: String
        - verificationLevel: VerificationLevel
        - dailyLimit: Money
        - minimumAmount: Money
        - maximumAmount: Money
        --
        + validateSingleAmount(amount: Money): Boolean
        + validateDailyAmount(amount: Money, used: Money): Boolean
        + validateConfiguration(): Boolean
    }

    interface FraudRule {
        + check(context: PaymentCheckContext): FraudDecision
    }

    class BlockedAccountRule <<rule>>
    class SinglePaymentLimitRule <<rule>>
    class DailyLimitRule <<rule>>
    class VelocityRule <<rule>> {
        - threshold: Integer
        - windowSeconds: Integer
        - blockDurationMinutes: Integer
    }

    BlockedAccountRule ..|> FraudRule
    SinglePaymentLimitRule ..|> FraudRule
    DailyLimitRule ..|> FraudRule
    VelocityRule ..|> FraudRule

    BlockedAccountRule ..> UserAccount : checks account
    SinglePaymentLimitRule ..> LimitRule : checks amount
    DailyLimitRule ..> LimitRule : checks daily limit

    ' Chain of Responsibility:
    ' Application-level orchestration executes the fraud-rule chain.
    ' PaymentCheckContext supplies account and payment-usage data.
    ' FraudDecision represents approval or rejection with a reason.
    ' These lightweight application contracts are omitted as classes.
    '
    ' Basic daily limit: 5,000 EGP.
    ' Verified daily limit: 30,000 EGP.
    ' Single-payment range: 5 to 10,000 EGP.
    ' More than 5 payments in 60 seconds: block for 10 minutes.
    '
    ' Daily-limit amount basis, timezone, counted states
    ' and velocity counting policy remain unresolved.
}

' ==================== 7. Notifications ====================

package "Notifications" {

    class Notification <<entity>> {
        - id: UUID
        - eventType: String
        - channel: NotificationChannel
        - messageContent: String
        - renderedSubject: String [0..1]
        - status: NotificationStatus
        - retryCount: Integer
        - nextRetryAt: DateTime [0..1]
        - lastErrorCode: String [0..1]
        - lastErrorMessage: String [0..1]
        - createdAt: DateTime
        - deliveredAt: DateTime [0..1]
        --
        + markDelivered(): void
        + recordFailure(code: String, message: String): void
        + scheduleRetry(at: DateTime): void
        + canRetry(): Boolean
        + markUndelivered(): void
    }

    class NotificationTemplate <<configuration model>> {
        - key: String
        - channel: NotificationChannel
        - eventType: String
        - subject: String [0..1]
        - bodyTemplate: String
        --
        + render(context: Map): String
    }

    enum NotificationChannel {
        SMS
        Email
        Push
    }

    enum NotificationStatus {
        Pending
        Delivered
        Undelivered
    }

    interface NotificationGateway {
        + deliver(notification: Notification): Boolean
    }

    NotificationTemplate "1" -- "0..*" Notification : generates
    Notification ..> NotificationGateway : delivery contract

    note bottom of Notification
        SMS and push on completion
        and confirmed failure.

        Failure messages retain a clear reason.
        Support email and message templates.

        Three retries, then Undelivered.
        Delivery failure never reverses payment.
    end note

    ' Observer pattern:
    ' Notifications reacts to committed PaymentCompleted
    ' and PaymentFailed events independently of payment processing.
    '
    ' SMS, Email and Push adapters realize NotificationGateway.
    ' Concrete notification adapters are omitted for readability.
    '
    ' Templates are configuration-based, not mandatory DB entities.
    ' A notification retains its rendered content for retries.
    ' Template channel must match notification channel.
    '
    ' Email triggers, retry intervals and acknowledgement
    ' semantics remain unresolved.
}

' ==================== 8. Reconciliation ====================

package "Reconciliation" {

    class SettlementRecord <<entity>> {
        - id: UUID
        - externalReference: String
        - amount: Money
        - outcome: BillerOutcomeType
        - settlementDate: Date
    }

    class ReconciliationReport <<entity>> {
        - id: UUID
        - reportDate: Date
        - generatedAt: DateTime
        --
        + addDiscrepancy(discrepancy: ReconciliationDiscrepancy): void
        + calculateSummary(): Map
    }

    class ReconciliationDiscrepancy <<entity>> {
        - id: UUID
        - discrepancyType: String
        - reviewStatus: String
        - description: String
        --
        + markReviewed(): void
    }

    ReconciliationReport "1" *-- "0..*" ReconciliationDiscrepancy : contains

    SettlementRecord "0..1" -- "0..*" ReconciliationDiscrepancy : settlement evidence

    ' A discrepancy may reference a local payment, a settlement
    ' record, or both. At least one reference must be present.
    '
    ' Only authoritative evidence may resolve Unknown payments.
    ' Reconciliation does not silently overwrite final states.
}

' ==================== Cross-Cutting Concepts ====================

package "Shared Domain Concepts" {

    class Money <<immutable value object>> {
        - amount: Decimal
        - currency: String
        --
        + add(other: Money): Money
        + subtract(other: Money): Money
        + multiply(factor: Decimal): Money
        + compareTo(other: Money): Integer
        + isNegative(): Boolean
    }

    class AuditRecord <<immutable entity>> {
        - id: UUID
        - actorType: String
        - action: String
        - reason: String
        - entityReference: String
        - timestamp: DateTime
    }

    note bottom of Money
        EGP with exact-decimal arithmetic.
        No floating-point money calculations.

        Signed ledger deltas are supported.
        Final rounding policy remains open.
    end note
}

' ==================== Cross-Module Associations ====================

' Payment participants:
' Distinct associations deliberately represent different roles.
' All references identify existing authorized domain objects.

UserAccount "1" -- "0..*" Payment : customer
UserAccount "1" -- "0..*" Payment : initiating actor
UserAccount "0..1" -- "0..*" Payment : participating agent
Wallet "1" -- "0..*" Payment : paying wallet

' Agent-assisted funding wallet and customer authorization
' remain unresolved. Customer and payer are not assumed identical.

' Inquiry and service ownership.

UserAccount "1" -- "0..*" BillInquiry : customer
BillerService "1" -- "0..*" BillInquiry : inquiries
BillerService "1" -- "0..*" Payment : payment target

' Payment must reference an inquiry for the same customer and service.

' Financial relationships.

Payment "1" -- "0..1" FundHold : reserved funds
Payment "0..1" -- "0..*" LedgerEntry : financial movements
Payment "1" -- "0..1" PaymentFinancialRecord : realized fee and commission
LedgerEntry "0..1" -- "0..1" PaymentFinancialRecord : commission credit

' Rejected payments have no hold.
' Successfully reserved payments retain one historical hold record.
' The hold's wallet must match the payment's paying wallet.
' Ledger entries reference their corresponding payment or top-up.
' A positive commission expense references exactly one matching
' commission-credit entry for the participating agent's wallet.

' Pricing and promotion relationships.

ServiceCategory "1" -- "0..*" FeeRule : pricing rules
Biller "1" -- "0..*" Promotion : promotional periods
FeeRule "1" -- "0..*" Payment : applied fee rule
Promotion "0..1" -- "0..*" Payment : applied promotion

' Historical rule versions and confirmed prices are preserved.
' CommissionAmount is calculated; PaymentFinancialRecord records
' commission actually credited and fee income actually recognized.

' Payment outcome and integration relationships.

Payment "0..1" -- "0..*" BillerCallbackRecord : correlated payment
Biller "1" -- "0..*" BillerCallbackRecord : callback source
Payment ..> BillerOutcome : processes normalized result

' Invalid or unmatched callbacks may have no associated payment.

' Refund request relationships - provisional FR-27.

UserAccount "1" -- "0..*" RefundRequest : requesting customer
UserAccount "0..1" -- "0..*" RefundRequest : reviewing support employee

' Requester must own the referenced Completed payment.
' Pending requests have no reviewer.
' Approved or Rejected requests require an authorized reviewer.
' Repeated requests and eligibility policies remain unresolved.

' Notification relationships.

Payment "1" -- "0..*" Notification : outcome messages
UserAccount "1" -- "0..*" Notification : recipient

' Notification uniqueness is based on payment, recipient,
' event type and channel to avoid duplicate outcome messages.

' Reconciliation relationships.

Biller "1" -- "0..*" SettlementRecord : settlement data
Biller "1" -- "0..*" ReconciliationReport : daily reports
Payment "0..1" -- "0..*" ReconciliationDiscrepancy : local payment

' Audit relationships.

UserAccount "0..1" -- "0..*" AuditRecord : responsible user
LedgerEntry "0..1" -- "1..*" AuditRecord : movement audit
PaymentFinancialRecord "0..1" -- "1..*" AuditRecord : financial audit
RefundRequest "0..1" -- "1..*" AuditRecord : request audit

' A system-generated audit record need not reference a human actor.
' Every money movement and administrative action records who,
' when and why. Other audited entities use entityReference.
'
' Financial, lifecycle and audit records survive deactivation.
' Composition represents conceptual lifecycle ownership,
' not permission for unrestricted database cascade deletion.

' ==================== Functional Requirement Traceability ====================
'
' FR-1  [Must]   UserAccount, Role, VerificationLevel
' FR-2  [Should] UserAccount.upgradeVerification()
' FR-3  [Must]   Wallet, LedgerEntry
' FR-4  [Must]   WalletTopUp, TopUpMethod, Wallet, LedgerEntry
' FR-5  [Must]   LedgerEntry, LedgerMovementType, derived balances
' FR-6  [Must]   Biller, BillerService, ServiceCategory
' FR-7  [Must]   BillerService.requiredInputFields
' FR-8  [Must]   BillInquiry, FeeRule, Money, BillerGateway
' FR-9  [Must]   Payment, Wallet, FundHold, BillerGateway
' FR-10 [Must]   PaymentRequestIdentity, LedgerEntry.operationKey
' FR-11 [Must]   Payment, PaymentStatus, PaymentState, PaymentStateChange
' FR-12 [Must]   FundHold, Wallet, LedgerEntry
' FR-13 [Must]   PaymentRetry, BillerOutcome, PaymentStatus
' FR-14 [Must]   BillerCallbackRecord, TopUpNetAdapter, BillerOutcome
' FR-15 [Must]   BillerGateway and three required biller adapters
' FR-16 [Must]   FeeRule, Promotion, FeeStrategy implementations
' FR-17 [Should] Payment agent association, PaymentFinancialRecord,
'                Wallet, CommissionCredit ledger movement
' FR-18 [Must]   LimitRule, SinglePaymentLimitRule, DailyLimitRule
' FR-19 [Should] VelocityRule, UserAccount.blockedUntil
' FR-20 [Must]   Payment, PaymentStateChange, PaymentRetry,
'                BillerCallbackRecord, LedgerEntry
' FR-21 [Should] UserAccount manual blocking operations
' FR-22 [Must]   Notification, NotificationTemplate,
'                NotificationChannel, NotificationGateway
' FR-23 [Should] Notification retry operations and status
' FR-24 [Should] FeeRule, Promotion, LimitRule, AuditRecord
' FR-25 [Must]   AuditRecord, LedgerEntry, PaymentFinancialRecord
' FR-26 [Should] SettlementRecord, ReconciliationReport,
'                ReconciliationDiscrepancy
' FR-27 [Could]  RefundRequest, RefundRequestStatus - Provisional
' FR-28 [Could]  Payment, PaymentStateChange, PaymentFinancialRecord
'
' ==================== Architecture and Consistency ====================
'
' Eight business modules are preserved.
' Shared Domain Concepts is not an additional business module.
'
' Selected patterns:
' 1. Adapter: BillerGateway and concrete biller adapters.
' 2. Factory: configuration-driven adapter resolution.
' 3. Strategy: FeeStrategy implementations.
' 4. State: Payment and PaymentState contract.
' 5. Chain of Responsibility: FraudRule implementations.
' 6. Observer: payment outcome events and Notifications.
'
' Factories, event subscribers, schedulers, application services,
' repositories and concrete state implementations are omitted
' where they would obscure the domain model.
'
' PostgreSQL row locking, transaction boundaries, database keys
' and durable asynchronous processing belong in subsequent
' sequence diagrams, the ER diagram and design README.
'
' All monetary operations remain atomic and idempotent.
' No automatic refund of Unknown payments is permitted.
' No completed-payment financial refund execution is introduced.
'
' Review status: Static source and UML consistency review only.
' Rendering and visual inspection have not been performed.

@enduml
~~~~

</details>

## 8. Design domain class diagram correction

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Introduced `NotificationService`, normalized `BillDetails`, principal-only gateway submission, application-owned `PaymentRequestIdentity`, a single current `PaymentState`, `ReconciliationResult` for matches and discrepancies, and `CommissionPolicy` for calculation independent of wallet credit.
- **Verdict** Accepted at source-review level. All six correction areas from [Entry 7](#7-design-domain-class-diagram) were addressed; the financial invariants, module boundaries and lifecycle remained consistent.
- **Associated files** `docs/design/02-domain-class.puml`.
- **Correction of** [Entry 7](#7-design-domain-class-diagram).

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

I have reviewed your generated PayLink domain class diagram against the official student brief, requirements.md, the accepted use-case diagram, Design Foundation Revision 2, and the UML and software architecture principles taught in Labs 1, 2 and 5.

The overall domain model is suitable, but I identified several architectural inconsistencies and missing responsibilities that must be corrected before the diagram is accepted.

**2. Task**

Revise the existing PlantUML domain class diagram to correct the following issues while preserving the established requirements, entities, financial invariants and architectural decisions.

**3. Input and Identified Issues**

**Issue 1 — Incorrect Notification dependency**

The Notification domain entity directly depends on NotificationGateway.

Under hexagonal architecture, notification delivery should be coordinated by an application-level NotificationService, not by the domain entity.

Remove this inappropriate dependency. If necessary, introduce a minimal NotificationService marked with an application-service stereotype, showing its dependencies on Notification and NotificationGateway.

The Notification entity must remain responsible for its delivery status, retry eligibility and other domain invariants.

**Issue 2 — Incorrect BillerGateway responsibilities**

The BillerGateway inquiry operation currently returns BillInquiry, which contains PayLink-specific information including quoted fees, total amounts and quote validity.

External biller adapters must not be responsible for calculating PayLink service fees or constructing the complete customer payment quote.

Introduce a minimal normalized BillDetails or BillerInquiryResult value object representing information returned by external billers.

The application layer should combine this result with FeeRule or FeeStrategy calculations to construct BillInquiry.

Revise the BillerGateway submission contract to clearly distinguish the bill principal from the total wallet charge. PayLink's service fee must not be submitted as part of the amount owed to the biller.

Ensure that the normalized gateway contract remains independent of external provider protocols.

Preserve TopUpNet's unresolved inquiry or quote contract.

**Issue 3 — Application metadata composed inside Payment**

Payment currently has a composition relationship with PaymentRequestIdentity, although PaymentRequestIdentity is identified as an application-level value object.

Correct this architectural inconsistency.

Keep idempotency key handling and request fingerprint comparison at the application level.

Represent the association between the application-level request identity and the corresponding payment without making the core Payment entity responsible for request-processing metadata.

The metadata may still be persisted alongside the payment in the eventual PostgreSQL schema.

**Issue 4 — Incomplete State pattern representation**

Payment currently has only a dependency on PaymentState, and all concrete state implementations are omitted.

Improve the representation so that it is clear that Payment delegates state-dependent behavior to its current PaymentState implementation.

Represent the eight concrete states concisely if this improves clarity. Alternatively, explicitly document their omission and show a meaningful current-state relationship.

Avoid creating two independent sources of truth for the current payment status.

Preserve exactly the eight official payment states, nine allowed transitions, and three final states.

Do not introduce new payment states.

**Issue 5 — Incomplete reconciliation model**

The current reconciliation model represents discrepancies but does not clearly represent successfully matched and reconciled payments.

FR-26 requires the system to compare settlement records with local payment records, record successful matches, and report discrepancies.

Revise the existing reconciliation entities or introduce one minimal reconciliation result concept that supports both matched and unmatched records.

Ensure that the model can represent:

- A successfully reconciled payment.
- A local payment with no corresponding settlement record.
- A settlement record with no corresponding local payment.
- Amount or status mismatches.

Reconciliation must not silently change final payment states.

**Issue 6 — Missing commission calculation responsibility**

Payment and PaymentFinancialRecord contain commission amounts, but the class diagram does not clearly show which domain component calculates the configurable agent commission.

Add a suitable commission calculation operation or minimal commission policy to the Fees and Commissions module.

The default commission is 40% of the applicable service fee.

Distinguish commission calculation from the actual credit to the agent wallet, which occurs only when payment completion is confirmed.

**4. Constraints**

- Preserve the eight business modules and six selected design patterns.
- Preserve all 28 functional requirements and their original priorities.
- Keep NestJS with JavaScript, PostgreSQL and hexagonal modular monolith architecture.
- Maintain the accepted use-case diagram as the functional baseline.
- Preserve correct UML notation, visibility, relationships, realization directions and multiplicities.
- Maintain exact-decimal money representation and immutable financial records.
- Preserve ledger-derived available and held wallet balances.
- Preserve the distinction between customer, initiating actor, participating agent and paying wallet.
- Keep one fund hold per qualifying payment.
- Do not introduce an artificial platform wallet or customer account.
- Preserve PaymentFinancialRecord for realized fee income and commission expense.
- Preserve safe idempotency, concurrency control and duplicate callback handling.
- Do not automatically refund Unknown payments.
- Do not introduce completed-payment financial refund execution.
- Keep RefundRequest provisional and separate from the Payment lifecycle.
- Preserve all three notification channels, message templates, failure reasons and retry behavior.
- Keep unresolved requirements explicitly marked as provisional or unresolved.
- Do not introduce unnecessary framework, controller, repository implementation or infrastructure classes.
- Application services or interfaces may be included selectively when necessary to explain architectural boundaries and design patterns.
- Reduce unnecessary comments and repeated implementation documentation where possible.
- Preserve concise FR-1 through FR-28 traceability.
- Do not modify the previously accepted use-case diagram or any repository files.
- Do not generate other diagrams or backend implementation code.

**5. Expected Output**

Return only the complete corrected PlantUML source code, starting with @startuml and ending with @enduml.

Target filename:

/docs/design/02-domain-class.puml

Before returning the corrected diagram, verify:

1. All six identified issues have been addressed.
2. Domain entities remain independent of external infrastructure.
3. Class responsibilities, associations and multiplicities are correct.
4. The diagram remains consistent with the accepted use-case diagram and revised design foundation.
5. Financial accounting, payment states and refund behavior remain correct.
6. The diagram provides a suitable foundation for the upcoming payment sequence, refund sequence, state and database ER diagrams.
7. PlantUML syntax is valid and the diagram remains readable.

Do not claim rendering or testing was performed unless it actually was.

Stop after returning the corrected domain class diagram.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/02-domain-class.puml
' Diagram: Revised UML Domain Class Diagram
' Baseline: Design Foundation Revision 2 and accepted use-case diagram
' Sources: Official Student Brief, requirements.md, Team Alignment
' UML guidance: Labs 1, 2 and 5
'
' Entity references are represented by labeled associations.
' Interfaces represent conceptual contracts for JavaScript.
' Provisional decisions remain subject to human approval.

title PayLink - Domain Class Diagram

skinparam shadowing false
skinparam packageStyle rectangle
skinparam classAttributeIconSize 0
skinparam defaultFontSize 12

hide empty members

' ==================== 1. Accounts and Wallet ====================

package "Accounts and Wallet" {

    class UserAccount <<entity>> {
        - id: UUID
        - identifier: String
        - role: Role
        - verificationLevel: VerificationLevel
        - manualBlocked: Boolean
        - blockedUntil: DateTime [0..1]
        - createdAt: DateTime
        --
        + upgradeVerification(): void
        + blockManually(): void
        + unblockManually(): void
        + blockTemporarily(until: DateTime): void
        + isBlocked(): Boolean
    }

    enum Role {
        Customer
        Agent
        Administrator
        Support
    }

    enum VerificationLevel {
        Basic
        Verified
    }

    class Wallet <<entity>> {
        - id: UUID
        - currency: String
        - /availableBalance: Money
        - /heldBalance: Money
        --
        + getAvailableBalance(): Money
        + getHeldBalance(): Money
        + hasSufficientFunds(amount: Money): Boolean
        + holdFunds(amount: Money): void
        + captureFunds(hold: FundHold): void
        + releaseFunds(hold: FundHold): void
        + creditFunds(amount: Money): void
    }

    class LedgerEntry <<immutable entity>> {
        - id: UUID
        - operationKey: String
        - movementType: LedgerMovementType
        - amount: Money
        - availableDelta: Money
        - heldDelta: Money
        - transactionReference: String
        - createdAt: DateTime
    }

    enum LedgerMovementType {
        WalletTopUp
        FundHold
        HoldCapture
        HoldRelease
        CommissionCredit
    }

    class WalletTopUp <<entity>> {
        - id: UUID
        - reference: String
        - amount: Money
        - method: TopUpMethod
        - status: TopUpStatus
        - createdAt: DateTime
        --
        + confirm(): void
        + reject(): void
    }

    enum TopUpMethod {
        SimulatedCard
        AgentCash
    }

    enum TopUpStatus {
        Pending
        Confirmed
        Rejected
    }

    class FundHold <<entity>> {
        - id: UUID
        - amount: Money
        - status: HoldStatus
        - createdAt: DateTime
        - resolvedAt: DateTime [0..1]
        --
        + capture(): void
        + release(): void
        + isActive(): Boolean
    }

    enum HoldStatus {
        Active
        Captured
        Released
    }

    UserAccount "1" -- "0..1" Wallet : owns
    Wallet "1" -- "0..*" LedgerEntry : records
    Wallet "1" -- "0..*" WalletTopUp : receives
    Wallet "1" -- "0..*" FundHold : reserves
    UserAccount "0..1" -- "0..*" WalletTopUp : confirming agent
    WalletTopUp "0..1" -- "0..*" LedgerEntry : funding movements

    note bottom of Wallet
        Customers and agents own exactly one wallet.
        Staff-only accounts own none.

        Balances derive from immutable ledger entries.
        Available and held balances cannot be negative.
    end note

    note bottom of FundHold
        One hold per qualifying payment.
        Capture or release once, never both.
    end note

    ' Verification evidence and approving role remain unresolved.
    ' Manual and temporary account blocks are independent.
    ' Successful top-up confirmation and its ledger credit are atomic.
    ' AgentCash requires an authorized confirming agent.
    '
    ' Ledger movements (availableDelta, heldDelta):
    ' WalletTopUp:      (+A,  0)
    ' FundHold:         (-A, +A)
    ' HoldCapture:      ( 0, -A)
    ' HoldRelease:      (+A, -A)
    ' CommissionCredit: (+C,  0)
    '
    ' Wallet funding is simulated, not a real payment integration.
}

' ==================== 2. Biller Catalog ====================

package "Biller Catalog" {

    class ServiceCategory <<entity>> {
        - id: UUID
        - name: String
        - active: Boolean
        --
        + enable(): void
        + disable(): void
    }

    class Biller <<entity>> {
        - id: UUID
        - code: String
        - name: String
        - adapterCode: String
        - active: Boolean
        --
        + enable(): void
        + disable(): void
    }

    class BillerService <<entity>> {
        - id: UUID
        - name: String
        - requiredInputFields: List<String>
        - minAmount: Money [0..1]
        - maxAmount: Money [0..1]
        - active: Boolean
        --
        + validateInput(values: Map): Boolean
        + validateAmount(amount: Money): Boolean
        + enable(): void
        + disable(): void
    }

    Biller "1" -- "0..*" BillerService : offers
    ServiceCategory "1" -- "0..*" BillerService : categorizes

    ' Disabled billers and services cannot receive new payments.
    ' Existing financial records and pending outcome resolution remain available.
}

' ==================== 3. Payment Processing ====================

package "Payment Processing" {

    class BillInquiry <<entity>> {
        - id: UUID
        - accountReference: String
        - accountInputs: Map
        - billerInquiryReference: String [0..1]
        - billAmount: Money
        - quotedFee: Money
        - /totalAmount: Money
        - customerName: String [0..1]
        - createdAt: DateTime
        - expiresAt: DateTime [0..1]
        --
        + isValid(at: DateTime): Boolean
        + calculateTotal(): Money
    }

    class Payment <<entity>> {
        - id: UUID
        - reference: String
        - billAmount: Money
        - serviceFee: Money
        - totalAmount: Money
        - commissionAmount: Money
        - feeRuleVersion: String
        - commissionPolicyVersion: String [0..1]
        - /status: PaymentStatus
        - billerReference: String [0..1]
        - failureReasonCode: String [0..1]
        - failureMessage: String [0..1]
        - createdAt: DateTime
        - completedAt: DateTime [0..1]
        --
        + holdFunds(): void
        + markSent(): void
        + complete(outcome: BillerOutcome): void
        + fail(outcome: BillerOutcome): void
        + markUnknown(): void
        + reject(reason: String): void
        + refund(): void
        + isFinal(): Boolean
    }

    enum PaymentStatus {
        Initiated
        FundsHeld
        SentToBiller
        Completed
        Failed
        Unknown
        Rejected
        Refunded
    }

    interface PaymentState <<state contract>> {
        + getStatus(): PaymentStatus
        + transition(event: String): PaymentStatus
        + isFinal(): Boolean
    }

    class PaymentStateChange <<immutable entity>> {
        - id: UUID
        - previousState: PaymentStatus [0..1]
        - newState: PaymentStatus
        - reasonCode: String [0..1]
        - reason: String
        - customerMessage: String [0..1]
        - providerErrorCode: String [0..1]
        - createdAt: DateTime
    }

    class PaymentRetry <<entity>> {
        - id: UUID
        - attemptNumber: Integer
        - scheduledAt: DateTime
        - executedAt: DateTime [0..1]
        - result: BillerOutcome [0..1]
        --
        + schedule(at: DateTime): void
        + recordResult(outcome: BillerOutcome): void
    }

    class RefundRequest <<provisional entity>> {
        - id: UUID
        - requestReason: String
        - status: RefundRequestStatus
        - requestedAt: DateTime
        - reviewedAt: DateTime [0..1]
        - reviewComment: String [0..1]
        --
        + submit(): void
        + approve(reviewer: UserAccount): void
        + reject(reviewer: UserAccount): void
        + isPending(): Boolean
    }

    enum RefundRequestStatus {
        Pending
        Approved
        Rejected
    }

    package "Payment Application" {

        class PaymentRequestIdentity <<application value object>> {
            - initiatedById: UUID
            - idempotencyKey: String
            - requestFingerprint: String
            --
            + matchesRequest(fingerprint: String): Boolean
        }

        class PaymentService <<application service>> {
            + inquireBill(customer: UserAccount, service: BillerService, inputs: Map): BillInquiry
            + initiatePayment(inquiry: BillInquiry, identity: PaymentRequestIdentity): Payment
            + processBillerOutcome(payment: Payment, outcome: BillerOutcome): void
            + refundFailedPayment(payment: Payment): void
        }
    }

    Payment "1" *-- "1..*" PaymentStateChange : lifecycle history
    Payment "1" -- "0..*" PaymentRetry : status queries
    Payment "1" -- "0..*" RefundRequest : refund requests
    BillInquiry "1" -- "0..1" Payment : confirmed quote

    ' State pattern: each Payment delegates state-dependent
    ' behavior to exactly one current PaymentState implementation.
    ' Stateless state implementations may be shared.

    Payment "0..*" --> "1" PaymentState : currentState
    PaymentState ..> PaymentStatus : identifies

    ' Exactly eight concrete state implementations are intended:
    ' InitiatedState, FundsHeldState, SentToBillerState,
    ' CompletedState, FailedState, UnknownState,
    ' RejectedState and RefundedState.
    '
    ' They realize PaymentState but are omitted visually to
    ' avoid eight additional classes with repetitive structure.
    '
    ' Payment.status is derived from currentState.getStatus().
    ' The persisted status is the state identifier used to
    ' reconstruct currentState, not a second mutable status.
    '
    ' Public Payment operations validate their business guards,
    ' delegate transition validation and replace currentState
    ' only when the requested transition is permitted.

    ' Application-level idempotency association.
    ' Navigation is from request metadata toward Payment only.

    PaymentRequestIdentity "1" --> "1" Payment : identifies persisted request

    PaymentService ..> PaymentRequestIdentity : validates idempotency
    PaymentService ..> Payment : coordinates
    PaymentService ..> BillInquiry : constructs

    note right of Payment
        Total = bill amount + service fee.

        Completed, Rejected and Refunded are final.
        Unknown retains held funds.
        TopUpNet acceptance is not completion.

        State changes and financial movements
        are coordinated atomically.
    end note

    note bottom of BillInquiry
        Single-use inquiry policy is proposed.
        Quote expiry, reuse and TopUpNet's
        quote contract remain unresolved.
    end note

    note bottom of RefundRequest
        FR-27 [Could - Provisional]

        Approval records a review decision only.
        The original payment remains Completed.
        No financial refund is executed.
    end note

    ' Official payment lifecycle - Student Brief Section 2.5:
    ' Initiated    -> FundsHeld
    ' Initiated    -> Rejected
    ' FundsHeld    -> SentToBiller
    ' SentToBiller -> Completed
    ' SentToBiller -> Failed
    ' SentToBiller -> Unknown
    ' Unknown      -> Completed
    ' Unknown      -> Failed
    ' Failed       -> Refunded
    '
    ' No other payment transitions are permitted.
    ' Payment.refund() exclusively means Failed -> Refunded.
    ' The initial history record has no previousState.
    '
    ' Request identity is validated before payment creation,
    ' quote consumption or financial operations.
    ' Each persisted payment has one request identity.
    ' An incoming request identity may exist before its Payment.
    '
    ' Identity metadata is persisted alongside Payment but is
    ' not owned or processed by the core Payment entity.
    ' The identity initiator must match the payment initiator.
    ' Same actor/key with a different fingerprint is a conflict.
    '
    ' Retry intervals: 1, 5 and 15 minutes.
    ' Absolute versus successive timing remains unresolved.
}

' ==================== 4. Biller Integration ====================

package "Biller Integration" {

    class BillDetails <<immutable value object>> {
        - accountReference: String
        - billAmount: Money
        - customerName: String [0..1]
        - billerInquiryReference: String [0..1]
    }

    class BillerOutcome <<immutable value object>> {
        - outcomeType: BillerOutcomeType
        - billerReference: String [0..1]
        - providerErrorCode: String [0..1]
        - reasonCode: String [0..1]
        - customerMessage: String [0..1]
        - occurredAt: DateTime
        --
        + isDefinitive(): Boolean
    }

    enum BillerOutcomeType {
        Confirmed
        Refused
        Accepted
        Indeterminate
    }

    class BillerCallbackRecord <<entity>> {
        - id: UUID
        - externalEventId: String [0..1]
        - externalReference: String [0..1]
        - outcome: BillerOutcome [0..1]
        - processingResult: String
        - receivedAt: DateTime
        --
        + recordProcessingResult(result: String): void
    }

    interface BillerGateway <<outbound port>> {
        + inquire(service: BillerService, inputs: Map): BillDetails
        + submitPayment(reference: String, service: BillerService, inputs: Map, billPrincipal: Money, billerInquiryReference: String [0..1]): BillerOutcome
        + queryStatus(reference: String): BillerOutcome
    }

    class ElectroCoAdapter <<adapter>>
    class AquaCoAdapter <<adapter>>
    class TopUpNetAdapter <<adapter>>

    ElectroCoAdapter ..|> BillerGateway
    AquaCoAdapter ..|> BillerGateway
    TopUpNetAdapter ..|> BillerGateway

    BillerGateway ..> BillDetails : returns inquiry data
    BillerGateway ..> BillerOutcome : returns payment outcome

    note bottom of BillerGateway
        Biller inquiry returns normalized bill details.
        PayLink calculates its own fees and total.

        Submit only the bill principal.
        Never submit the service fee to the biller.
    end note

    ' Adapter pattern: isolates provider-specific protocols.
    ' Factory pattern: BillerAdapterFactory resolves adapters
    ' using configured adapter codes; omitted for readability.
    '
    ' ElectroCo: REST JSON.
    ' AquaCo: SOAP-style XML over HTTP.
    ' TopUpNet: REST JSON with asynchronous callbacks.
    '
    ' Failed inquiries produce a normalized inquiry error,
    ' not a successful BillDetails or payable quote.
    '
    ' TopUpNet's inquiry/quote, status-query contract and
    ' final-callback deadline remain unresolved.
    '
    ' Duplicate callbacks are ignored financially and logged.
    ' Invalid or unmatched callbacks remain recordable.
    ' Callback authentication and correlation fields remain open.
    ' NetCo remains optional.
}

' ==================== 5. Fees and Commissions ====================

package "Fees and Commissions" {

    class FeeRule <<entity>> {
        - id: UUID
        - version: String
        - strategyType: String
        - configuredValues: Map
        --
        + calculateFee(amount: Money): Money
        + validateConfiguration(): Boolean
    }

    class Promotion <<entity>> {
        - id: UUID
        - startDate: DateTime
        - endDate: DateTime
        - active: Boolean
        --
        + isApplicable(at: DateTime): Boolean
    }

    interface FeeStrategy {
        + calculate(amount: Money): Money
    }

    class FixedFeeStrategy <<strategy>> {
        - fixedFee: Money
    }

    class PercentageFeeStrategy <<strategy>> {
        - percentage: Decimal
        - minimumFee: Money
    }

    class TieredFeeStrategy <<strategy>> {
        - threshold: Money
        - lowerTierFee: Money
        - upperTierFee: Money
    }

    class ZeroFeeStrategy <<strategy>>

    class CommissionPolicy <<configuration model>> {
        - version: String
        - commissionRate: Decimal
        --
        + calculateCommission(serviceFee: Money): Money
        + validateConfiguration(): Boolean
    }

    class PaymentFinancialRecord <<immutable entity>> {
        - id: UUID
        - grossFeeIncome: Money
        - commissionExpense: Money
        - /netFeeIncome: Money
        - recordedAt: DateTime
        --
        + calculateNetFeeIncome(): Money
    }

    FixedFeeStrategy ..|> FeeStrategy
    PercentageFeeStrategy ..|> FeeStrategy
    TieredFeeStrategy ..|> FeeStrategy
    ZeroFeeStrategy ..|> FeeStrategy

    FeeRule ..> FeeStrategy : delegates calculation
    Promotion ..> ZeroFeeStrategy : applies

    note bottom of CommissionPolicy
        Default configurable commission: 40%
        of the applicable service fee.

        Calculates commission only.
        Does not credit the agent wallet.
    end note

    note bottom of PaymentFinancialRecord
        Exactly one record per Completed payment.
        No record for other payment states.

        Net income = gross fee - commission expense.

        Positive commission requires a matching
        agent-wallet ledger credit.
    end note

    ' Strategy pattern: fixed, percentage, tiered and zero fees.
    '
    ' Electricity and water: fixed 2.50 EGP.
    ' Mobile top-up: 1.5%, minimum 1 EGP.
    ' Internet: 2 EGP up to 200 EGP, otherwise 4 EGP.
    ' Applicable active promotion: zero fee.
    '
    ' CommissionPolicy calculates the commission for eligible
    ' agent-assisted payments. Other payments have zero commission.
    '
    ' Payment preserves the calculated commission snapshot.
    ' Actual agent credit and financial recognition occur
    ' atomically only on confirmed completion.
    '
    ' CommissionPolicy is configurable; a separate database
    ' table is not required solely for this conceptual class.
    ' Promotion overlap and monetary rounding remain unresolved.
}

' ==================== 6. Fraud Checks ====================

package "Fraud Checks" {

    class LimitRule <<entity>> {
        - id: UUID
        - version: String
        - verificationLevel: VerificationLevel
        - dailyLimit: Money
        - minimumAmount: Money
        - maximumAmount: Money
        --
        + validateSingleAmount(amount: Money): Boolean
        + validateDailyAmount(amount: Money, used: Money): Boolean
        + validateConfiguration(): Boolean
    }

    interface FraudRule {
        + check(context: PaymentCheckContext): FraudDecision
    }

    class BlockedAccountRule <<rule>>
    class SinglePaymentLimitRule <<rule>>
    class DailyLimitRule <<rule>>

    class VelocityRule <<rule>> {
        - threshold: Integer
        - windowSeconds: Integer
        - blockDurationMinutes: Integer
    }

    BlockedAccountRule ..|> FraudRule
    SinglePaymentLimitRule ..|> FraudRule
    DailyLimitRule ..|> FraudRule
    VelocityRule ..|> FraudRule

    BlockedAccountRule ..> UserAccount : checks account
    SinglePaymentLimitRule ..> LimitRule : checks amount
    DailyLimitRule ..> LimitRule : checks daily limit

    ' Chain of Responsibility: application orchestration
    ' evaluates the fraud-rule chain before reserving funds.
    '
    ' PaymentCheckContext supplies account and usage information.
    ' FraudDecision represents approval or rejection with a reason.
    ' These lightweight contracts are omitted visually.
    '
    ' Basic daily limit: 5,000 EGP.
    ' Verified daily limit: 30,000 EGP.
    ' Single-payment range: 5 to 10,000 EGP.
    ' More than 5 payments in 60 seconds: block for 10 minutes.
    '
    ' Amount basis, daily timezone, counted payment states
    ' and velocity counting policy remain unresolved.
}

' ==================== 7. Notifications ====================

package "Notifications" {

    class Notification <<entity>> {
        - id: UUID
        - eventType: String
        - channel: NotificationChannel
        - messageContent: String
        - renderedSubject: String [0..1]
        - status: NotificationStatus
        - retryCount: Integer
        - nextRetryAt: DateTime [0..1]
        - lastErrorCode: String [0..1]
        - lastErrorMessage: String [0..1]
        - createdAt: DateTime
        - deliveredAt: DateTime [0..1]
        --
        + markDelivered(): void
        + recordFailure(code: String, message: String): void
        + scheduleRetry(at: DateTime): void
        + canRetry(): Boolean
        + markUndelivered(): void
    }

    class NotificationTemplate <<configuration model>> {
        - key: String
        - channel: NotificationChannel
        - eventType: String
        - subject: String [0..1]
        - bodyTemplate: String
        --
        + render(context: Map): String
    }

    enum NotificationChannel {
        SMS
        Email
        Push
    }

    enum NotificationStatus {
        Pending
        Delivered
        Undelivered
    }

    interface NotificationGateway <<outbound port>> {
        + deliver(notification: Notification): Boolean
    }

    class NotificationService <<application service>> {
        + handlePaymentCompleted(paymentId: UUID, recipientId: UUID): void
        + handlePaymentFailed(paymentId: UUID, recipientId: UUID, reason: String): void
        + sendNotification(notification: Notification): void
        + retryNotification(notification: Notification): void
    }

    NotificationTemplate "1" -- "0..*" Notification : generates

    NotificationService ..> Notification : manages delivery
    NotificationService ..> NotificationTemplate : renders messages
    NotificationService ..> NotificationGateway : delivers through

    note bottom of Notification
        SMS and push on completion
        and confirmed failure.

        Support email and message templates.
        Preserve customer-facing failure reasons.

        Three retries, then Undelivered.
        Delivery failure never reverses payment.
    end note

    ' Observer pattern: NotificationService subscribes to
    ' committed PaymentCompleted and PaymentFailed events.
    '
    ' The Notification entity manages status and retry invariants.
    ' It does not communicate with delivery infrastructure.
    '
    ' NotificationService invokes the gateway and records
    ' normalized delivery results on Notification.
    '
    ' SMS, Email and Push adapters realize NotificationGateway.
    ' Concrete notification adapters are omitted visually.
    '
    ' Templates are configuration-based.
    ' Rendered messages are retained for consistent retries.
    ' Template channel and event type must match Notification.
    '
    ' Deduplicate by payment, recipient, event type and channel.
    ' Initial attempt plus three retries.
    ' Unknown payments generate no definitive outcome message.
    ' Email triggers and retry timing remain unresolved.
}

' ==================== 8. Reconciliation ====================

package "Reconciliation" {

    class SettlementRecord <<entity>> {
        - id: UUID
        - externalReference: String
        - amount: Money
        - outcome: BillerOutcomeType
        - settlementDate: Date
    }

    class ReconciliationReport <<entity>> {
        - id: UUID
        - reportDate: Date
        - generatedAt: DateTime
        --
        + addResult(result: ReconciliationResult): void
        + calculateSummary(): Map
        + getDiscrepancies(): List<ReconciliationResult>
    }

    class ReconciliationResult <<entity>> {
        - id: UUID
        - resultType: ReconciliationResultType
        - description: String
        - reviewedAt: DateTime [0..1]
        --
        + isMatched(): Boolean
        + isDiscrepancy(): Boolean
        + markReviewed(): void
    }

    enum ReconciliationResultType {
        Matched
        MissingSettlementRecord
        MissingLocalPayment
        AmountMismatch
        StatusMismatch
        AmountAndStatusMismatch
    }

    ReconciliationReport "1" -- "0..*" ReconciliationResult : contains
    SettlementRecord "0..1" -- "0..*" ReconciliationResult : settlement evidence

    note bottom of ReconciliationResult
        Matched: payment and settlement agree.

        MissingSettlementRecord: payment only.
        MissingLocalPayment: settlement only.
        Mismatch: both records exist but disagree.

        At least one reference is required.
    end note

    ' ReconciliationResult replaces the discrepancy-only entity.
    ' Successful matches and discrepancies are both persisted.
    ' Discrepancies are results whose type is not Matched.
    '
    ' Local and settlement records must belong to the report's biller.
    ' Matched results require agreement on identity, amount and status.
    ' Amount comparison uses the bill principal, not PayLink's fee.
    '
    ' Reconciliation status is represented by recorded results,
    ' not by an additional PaymentStatus value.
    '
    ' Only authoritative evidence may resolve Unknown payments
    ' through Payment Processing and the official lifecycle.
    ' Reconciliation never silently changes final payment states.
    '
    ' Settlement completeness and authority remain unresolved.
    ' Absence from an incomplete file is not proof of failure.
}

' ==================== Shared Domain Concepts ====================

package "Shared Domain Concepts" {

    class Money <<immutable value object>> {
        - amount: Decimal
        - currency: String
        --
        + add(other: Money): Money
        + subtract(other: Money): Money
        + multiply(factor: Decimal): Money
        + compareTo(other: Money): Integer
        + isNegative(): Boolean
    }

    class AuditRecord <<immutable entity>> {
        - id: UUID
        - actorType: String
        - action: String
        - reason: String
        - entityReference: String
        - timestamp: DateTime
    }

    note bottom of Money
        EGP with exact-decimal arithmetic.
        Signed ledger deltas are supported.

        Floating-point money is prohibited.
        Rounding policy remains unresolved.
    end note
}

' ==================== Cross-Module Associations ====================

' Payment participants: distinct roles and responsibilities.

UserAccount "1" -- "0..*" Payment : customer
UserAccount "1" -- "0..*" Payment : initiating actor
UserAccount "0..1" -- "0..*" Payment : participating agent
Wallet "1" -- "0..*" Payment : paying wallet

' Customer and initiating actor coincide for ordinary payments.
' Agent-assisted funding wallet and authorization remain unresolved.

' Inquiry ownership and selected biller service.

UserAccount "1" -- "0..*" BillInquiry : customer
BillerService "1" -- "0..*" BillInquiry : inquiries
BillerService "1" -- "0..*" Payment : payment target

' Payment and inquiry must identify the same customer and service.
' Confirmed monetary amounts must match the reviewed quote.

' Financial relationships.

Payment "1" -- "0..1" FundHold : reserved funds
Payment "0..1" -- "0..*" LedgerEntry : financial movements
Payment "1" -- "0..1" PaymentFinancialRecord : realized financial record
LedgerEntry "0..1" -- "0..1" PaymentFinancialRecord : commission credit

' Rejected payments have no hold.
' FundsHeld and subsequent states retain one historical hold.
' The hold's wallet must match the payment's paying wallet.
'
' Each ledger movement references its payment or wallet top-up.
' Positive commission expense requires one matching commission
' credit for the participating agent's wallet and same payment.
' No artificial platform wallet or customer exists.

' Fee and promotion relationships.

ServiceCategory "1" -- "0..*" FeeRule : pricing rules
Biller "1" -- "0..*" Promotion : promotional periods
FeeRule "1" -- "0..*" Payment : applied fee rule
Promotion "0..1" -- "0..*" Payment : applied promotion

' Historical pricing versions and monetary snapshots are preserved.

' Biller callback relationships.

Payment "0..1" -- "0..*" BillerCallbackRecord : correlated payment
Biller "1" -- "0..*" BillerCallbackRecord : callback source

Payment ..> BillerOutcome : validates normalized outcome

' Invalid or unmatched callbacks may have no associated payment.

' Provisional completed-payment refund request relationships.

UserAccount "1" -- "0..*" RefundRequest : requesting customer
UserAccount "0..1" -- "0..*" RefundRequest : reviewing support employee

' Requester must own the referenced Completed payment.
' Pending requests have no reviewer.
' Approved or Rejected requests have one authorized reviewer.
' Eligibility and repeated-request policies remain unresolved.
' No wallet movement follows approval.

' Notification relationships.

Payment "1" -- "0..*" Notification : outcome messages
UserAccount "1" -- "0..*" Notification : recipient

' Reconciliation relationships.

Biller "1" -- "0..*" SettlementRecord : settlement data
Biller "1" -- "0..*" ReconciliationReport : daily reports
Payment "0..1" -- "0..*" ReconciliationResult : local payment

' Both Payment and SettlementRecord are individually optional
' on ReconciliationResult, but cannot both be absent.

' Audit relationships.

UserAccount "0..1" -- "0..*" AuditRecord : responsible user
LedgerEntry "0..1" -- "1..*" AuditRecord : movement audit
PaymentFinancialRecord "0..1" -- "1..*" AuditRecord : financial audit
RefundRequest "0..1" -- "1..*" AuditRecord : request audit

' System-generated audit records may have no human actor.
' Audit records identify who, when and why.
' Other audited entities are identified by entityReference.
'
' Financial and audit records survive account/biller deactivation.
' Payment history composition denotes conceptual ownership,
' not permission for unrestricted cascading deletion.

' ==================== Application Dependencies ====================

PaymentService ..> BillerGateway : obtains bill details and submits principal
PaymentService ..> FeeRule : calculates service fee
PaymentService ..> Promotion : evaluates promotional fee
PaymentService ..> CommissionPolicy : calculates agent commission
PaymentService ..> Wallet : coordinates financial movements
PaymentService ..> FundHold : coordinates reservation
PaymentService ..> FraudRule : evaluates payment eligibility
PaymentService ..> PaymentFinancialRecord : recognizes realized amounts

' PaymentService combines normalized BillDetails with PayLink
' fee calculations to construct BillInquiry.
'
' BillerGateway does not construct customer payment quotes,
' calculate PayLink fees or receive the total wallet charge.
'
' Application services coordinate financial transactions,
' persistence, authorization and durable outcome events.
' Domain entities do not depend on infrastructure implementations.
'
' PaymentService operation signatures are conceptual;
' authentication context and complete request parameters
' will be refined in application and API design.

' ==================== Functional Requirements Traceability ====================
'
' FR-1  [Must]   UserAccount, Role, VerificationLevel
' FR-2  [Should] UserAccount.upgradeVerification()
' FR-3  [Must]   Wallet, LedgerEntry, derived balances
' FR-4  [Must]   WalletTopUp, TopUpMethod, Wallet, LedgerEntry
' FR-5  [Must]   LedgerEntry, LedgerMovementType
' FR-6  [Must]   Biller, BillerService, ServiceCategory
' FR-7  [Must]   BillerService.requiredInputFields
' FR-8  [Must]   BillDetails, BillInquiry, PaymentService, FeeRule
' FR-9  [Must]   Payment, Wallet, FundHold, BillerGateway
' FR-10 [Must]   PaymentRequestIdentity, PaymentService,
'                LedgerEntry.operationKey
' FR-11 [Must]   Payment, PaymentStatus, PaymentState,
'                PaymentStateChange
' FR-12 [Must]   FundHold, Wallet, LedgerEntry
' FR-13 [Must]   PaymentRetry, BillerOutcome, PaymentStatus
' FR-14 [Must]   BillerCallbackRecord, TopUpNetAdapter,
'                PaymentService
' FR-15 [Must]   BillerGateway and three required adapters
' FR-16 [Must]   FeeRule, Promotion, FeeStrategy implementations
' FR-17 [Should] CommissionPolicy, Payment agent association,
'                PaymentFinancialRecord, CommissionCredit
' FR-18 [Must]   LimitRule, SinglePaymentLimitRule, DailyLimitRule
' FR-19 [Should] VelocityRule, UserAccount.blockedUntil
' FR-20 [Must]   Payment, PaymentStateChange, PaymentRetry,
'                BillerCallbackRecord, LedgerEntry
' FR-21 [Should] UserAccount manual blocking operations
' FR-22 [Must]   Notification, NotificationTemplate,
'                NotificationService, NotificationGateway
' FR-23 [Should] Notification retry operations and status
' FR-24 [Should] FeeRule, Promotion, LimitRule, AuditRecord
' FR-25 [Must]   AuditRecord, LedgerEntry, PaymentFinancialRecord
' FR-26 [Should] SettlementRecord, ReconciliationReport,
'                ReconciliationResult, ReconciliationResultType
' FR-27 [Could]  RefundRequest, RefundRequestStatus - Provisional
' FR-28 [Could]  Payment, PaymentStateChange, PaymentFinancialRecord
'
' ==================== Architecture and Consistency ====================
'
' Architecture: NestJS with JavaScript, PostgreSQL,
' modular monolith with hexagonal ports-and-adapters principles.
'
' Eight business modules are preserved.
' Shared Domain Concepts is not an additional business module.
' Payment Application is a layer within Payment Processing.
'
' Selected design patterns:
' 1. Adapter: BillerGateway and concrete biller adapters.
' 2. Factory: configuration-driven adapter resolution.
' 3. Strategy: FeeStrategy implementations.
' 4. State: Payment delegates to its current PaymentState.
' 5. Chain of Responsibility: FraudRule implementations.
' 6. Observer: committed outcome events and NotificationService.
'
' Financial invariants:
' - Exact-decimal monetary arithmetic.
' - Immutable ledger entries and financial records.
' - Atomic holds, captures, releases and commission credits.
' - PostgreSQL row locking and concurrency safety.
' - Idempotent requests, callbacks and financial operations.
' - No automatic refund of Unknown payments.
' - No completed-payment financial refund execution.
'
' Revision notes:
' - Notification delivery moved to NotificationService.
' - BillDetails separates external inquiry data from PayLink quotes.
' - BillerGateway submits principal rather than total wallet charge.
' - Request identity remains application-owned metadata.
' - Payment has one current state and a derived status.
' - ReconciliationResult records matches and discrepancies.
' - CommissionPolicy explicitly calculates configurable commission.
'
' ER design alignment:
' ReconciliationResult supersedes the previous discrepancy-only
' persistence concept. A reconciliation_results table should
' support both matched records and discrepancies.
' CommissionPolicy may be represented through configuration.
'
' Remaining unresolved decisions retain their status in
' Design Foundation Revision 2.
'
' Review status: Static source and UML consistency review only.
' Rendering and executable testing have not been performed.

@enduml
~~~~

</details>

## 9. Design payment state diagram

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated the official eight-state, nine-transition payment state machine with final states Completed, Rejected and Refunded. Preserved held funds during Unknown, 10-second timeout, status-query schedule and separation from provisional FR-27.
- **Verdict** Accepted at source-review level with two minor refinements recommended: remove the trigger label from the initial pseudostate arrow, and label the FundsHeld-to-SentToBiller event as dispatch with an effect that records dispatch rather than submitting the request again. Application of these manual refinements and rendering were not independently verified; no separate correction prompt was sent.
- **Associated files** `docs/design/05-payment-state.puml`.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

You are a software architect assisting with the PayLink Phase 1 Design Pack.

I have reviewed and accepted the revised domain class diagram at the source-code level. We will now generate the payment state diagram before proceeding to the two sequence diagrams.

Use the official student brief, corrected Design Foundation Revision 2, accepted use-case diagram and revised domain class diagram as the working design baseline.

Follow the structured prompting methodology from Lab 2 and augmented design methodology from Lab 5.

**2. Task**

Generate a formal UML state machine diagram using PlantUML that represents the complete lifecycle of a PayLink payment.

The diagram must strictly follow Section 2.5 of the official student brief and remain consistent with the Payment, PaymentStatus and PaymentState concepts in the revised domain class diagram.

**3. Input**

The eight official payment states are:

- Initiated
- FundsHeld
- SentToBiller
- Completed
- Failed
- Unknown
- Rejected
- Refunded

The nine permitted transitions are:

1. Initiated → FundsHeld: Fraud checks pass and sufficient wallet funds are available.
2. Initiated → Rejected: Fraud checks fail or funds are insufficient.
3. FundsHeld → SentToBiller: Payment request is sent to the biller.
4. SentToBiller → Completed: Biller definitively confirms success.
5. SentToBiller → Failed: Biller definitively refuses payment.
6. SentToBiller → Unknown: No answer within the configured timeout.
7. Unknown → Completed: Later confirmation through callback, status query or authoritative settlement evidence.
8. Unknown → Failed: Later refusal or authoritative reconciliation establishes non-payment.
9. Failed → Refunded: Held funds are successfully released to the paying wallet.

Completed, Rejected and Refunded are final states.

Relevant requirements include FR-5, FR-9, FR-10, FR-11, FR-12, FR-13, FR-14, FR-17, FR-18, FR-19, FR-22, FR-25 and FR-26.

**4. Constraints**

UML requirements:

- Use valid PlantUML state diagram syntax.
- Include an initial pseudostate leading to Initiated.
- Clearly identify Completed, Rejected and Refunded as final states.
- Preserve exactly eight named payment states and nine business-state transitions, excluding initial and termination pseudostate connections.
- Label transitions using meaningful events, guards and financial effects where appropriate.
- Do not introduce additional states or unauthorized transitions.
- Do not use self-transitions for events that leave the payment state unchanged.
- Keep the diagram concise, readable and suitable for academic submission.

Financial requirements:

- Initiated and Rejected must not have held funds.
- The transition to FundsHeld reserves the total payment amount, including the service fee.
- Funds must be reserved before contacting the biller.
- A successful payment captures the existing held funds exactly once.
- Completed payments recognize fee income and credit applicable agent commission exactly once.
- Confirmed failure leads to Failed, followed by Refunded only after the hold is successfully released.
- Releasing held funds restores the paying wallet's available balance.
- Wallet movements and their corresponding audit records must be recorded atomically.
- Unknown payments retain their held funds.
- Unknown must never transition directly to Refunded.
- Completed must never transition to Refunded.

Timeout and asynchronous behavior:

- A live biller request that receives no answer within 10 seconds transitions to Unknown.
- Unknown payments are re-queried up to three times, after 1, 5 and 15 minutes.
- If all three status queries remain inconclusive, the payment remains Unknown and awaits reconciliation.
- Do not blindly resubmit the financial payment when querying its status.
- TopUpNet's initial acceptance is not final success.
- An accepted TopUpNet payment remains SentToBiller while awaiting its final callback under the provisional design.
- A later definitive callback may resolve SentToBiller or Unknown according to the official transitions.
- Duplicate callbacks and repeated idempotent requests must not cause additional state transitions or financial movements.
- Represent events that leave the state unchanged through concise notes rather than additional transition arrows.
- The interpretation of retry intervals and TopUpNet's final-callback deadline remain unresolved.

Additional constraints:

- Notifications occur independently after the relevant outcome is committed.
- Notification failure must not reverse payment completion.
- FR-27 completed-payment refund requests belong to a separate provisional workflow and must not appear in the Payment lifecycle.
- Do not confuse PaymentStatus with FundHold status, RefundRequestStatus, NotificationStatus or BillerOutcomeType.
- Do not silently resolve the unresolved recovery scenario in which a FundsHeld payment cannot be dispatched.
- Avoid unnecessary implementation details, excessive notes and repeated documentation.
- Include concise requirement traceability in source comments.
- Do not modify previously accepted diagrams or repository files.

**5. Expected Output**

Return only the complete PlantUML state diagram source code beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/05-payment-state.puml

Before returning the source, verify:

1. Exactly eight official payment states.
2. Exactly nine permitted business-state transitions.
3. Correct initial and final states.
4. Correct transition directions, events and guards.
5. Correct financial effects.
6. Correct timeout and asynchronous callback handling.
7. No unauthorized transitions.
8. Consistency with the accepted domain class diagram and official student brief.
9. Valid PlantUML syntax.

Do not claim that rendering or executable testing has been performed unless it actually has.

Do not generate any other diagrams or implementation code.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/05-payment-state.puml
' Diagram: UML Payment State Machine
' Baseline: Official Student Brief Section 2.5,
' Design Foundation Revision 2 and accepted domain class diagram.
' UML guidance: Labs 1, 2 and 5.

title PayLink - Payment Lifecycle

skinparam shadowing false
skinparam defaultFontSize 12

' ==================== Official Payment States ====================

state Initiated
state FundsHeld
state SentToBiller
state Completed
state Failed
state Unknown
state Rejected
state Refunded

Initiated : No funds held
FundsHeld : Total payment amount reserved
SentToBiller : Funds remain held
Unknown : Outcome unresolved; funds remain held
Failed : Confirmed failure; hold awaits release

Completed : Final state
Completed : Hold captured and financial records committed

Rejected : Final state
Rejected : No funds held or charged

Refunded : Final state
Refunded : Held funds returned to paying wallet

' ==================== Initial Pseudostate ====================

[*] --> Initiated : Payment created

' ==================== Nine Official Transitions ====================

' Transition 1 - FR-5, FR-9, FR-12, FR-18, FR-19, FR-25

Initiated --> FundsHeld : Validation completed\n[Fraud checks pass and sufficient funds]\n/ Reserve total amount; record ledger and audit

' Transition 2 - FR-9, FR-18, FR-19

Initiated --> Rejected : Validation completed\n[Fraud checks fail or insufficient funds]\n/ Record rejection reason

' Transition 3 - FR-9, FR-11, FR-12

FundsHeld --> SentToBiller : Payment request sent\n[Active fund hold exists]\n/ Submit bill principal using unique reference

' Transition 4 - FR-5, FR-9, FR-11, FR-17, FR-25

SentToBiller --> Completed : Biller confirms success\n[Definitive confirmation and active hold]\n/ Capture hold; recognize fee income;\ncredit applicable commission; record ledger and audit

' Transition 5 - FR-9, FR-11, FR-12, FR-22

SentToBiller --> Failed : Biller refuses payment\n[Definitive refusal]\n/ Record normalized failure reason

' Transition 6 - FR-11, FR-13

SentToBiller --> Unknown : after (10 seconds)\n[Live biller request receives no answer]\n/ Retain hold; schedule status queries

' Transition 7 - FR-5, FR-11, FR-13, FR-14, FR-17, FR-25, FR-26

Unknown --> Completed : Later confirmation\n[Authoritative success evidence and active hold]\n/ Capture hold; recognize fee income;\ncredit applicable commission; record ledger and audit

' Transition 8 - FR-11, FR-12, FR-13, FR-14, FR-26

Unknown --> Failed : Later refusal or reconciliation\n[Non-payment definitively established]\n/ Record normalized failure reason

' Transition 9 - FR-5, FR-11, FR-12, FR-25

Failed --> Refunded : Hold release succeeds\n[Active hold and confirmed failure]\n/ Restore available funds; record ledger and audit

' ==================== Final Pseudostate Connections ====================

Completed --> [*]
Rejected --> [*]
Refunded --> [*]

' These termination connections do not represent additional
' business-state transitions or changes to PaymentStatus.

' ==================== Important Constraints ====================

note left of FundsHeld
    Reserve bill amount plus service fee.

    Available balance decreases.
    Held balance increases by the same amount.

    Funds must be held before biller contact.

    Unresolved: recovery when a payment
    definitively cannot be dispatched.
    No additional transition is assumed.
end note

note right of SentToBiller
    TopUpNet initial acceptance is not success.

    Provisional behavior:
    Remain SentToBiller awaiting the final callback.

    The final-callback deadline remains unresolved.

    Definitive callbacks may resolve
    SentToBiller or Unknown.

    Duplicate callbacks and idempotent replays
    cause no additional financial effects or
    state transitions. Duplicates are logged.
end note

note right of Unknown
    Re-query payment status up to three times:
    after 1, 5 and 15 minutes.

    Do not resubmit the financial payment.

    Inconclusive queries leave the state unchanged.
    After all three, await reconciliation.

    Absolute versus successive retry timing
    remains unresolved.

    Never release funds while the outcome
    remains uncertain.
end note

note left of Completed
    Capture the existing hold exactly once.
    Do not deduct available funds again.

    Create one PaymentFinancialRecord.
    Credit applicable agent commission once.

    Commit financial movements, state history
    and corresponding audit records atomically.
end note

note right of Failed
    Confirmed failure is not an unknown outcome.

    Preserve the customer-facing refusal reason.

    Release held funds automatically.
    No customer or support approval is required.

    If release fails, remain Failed and
    retry safely without duplicate credit.
end note

note bottom of Refunded
    Held balance decreases.
    Available balance increases by the same amount.

    Release, ledger entry, audit record and
    Refunded transition are committed atomically.
end note

' ==================== Cross-Cutting Behavior ====================
'
' All monetary calculations use exact-decimal Money values.
' Wallet balances are derived from immutable ledger entries.
' Available and held balances must never become negative.
' One hold per qualifying payment; capture or release, never both.
'
' Hold reservation, successful completion and hold release
' each require atomic financial and lifecycle operations.
' PostgreSQL locking and operation-level idempotency protect
' concurrent payments and repeated outcome processing.
'
' Payment delegates transition validation to its current
' PaymentState implementation. PaymentStatus is derived from it.
' Persist each successful transition in PaymentStateChange,
' including the initial Initiated history record.
'
' Notifications:
' - Publish completion or confirmed-failure events after commit.
' - Send SMS and push independently of financial processing.
' - Failure messages include the normalized refusal reason.
' - Do not claim funds were returned before release commits.
' - Notification failure never reverses payment completion.
' - Unknown does not generate a definitive outcome notification.
'
' FR-27 completed-payment refund requests remain a separate
' provisional workflow and cannot change PaymentStatus.
'
' Reconciliation may resolve Unknown using authoritative evidence.
' Conflicting evidence concerning final payments is reported
' as a discrepancy, not applied as an unauthorized transition.
'
' ==================== Requirement Traceability ====================
'
' FR-5  [Must]   Ledger-recorded holds, captures and releases.
' FR-9  [Must]   Wallet-funded payment lifecycle.
' FR-10 [Must]   Idempotent requests and financial effects.
' FR-11 [Must]   Eight official states and nine transitions.
' FR-12 [Must]   Reserve funds before dispatch; release on failure.
' FR-13 [Must]   Timeout, Unknown, status queries and reconciliation.
' FR-14 [Must]   Asynchronous callbacks and duplicate handling.
' FR-17 [Should] Agent commission credited only on completion.
' FR-18 [Must]   Payment-limit validation and rejection reasons.
' FR-19 [Should] Velocity checks and temporary blocking.
' FR-22 [Must]   Independent completion and failure notifications.
' FR-25 [Must]   Audited financial movements.
' FR-26 [Should] Authoritative settlement outcomes.
'
' ==================== Static Review ====================
'
' Named payment states: 8
' Business-state transitions: 9
' Initial pseudostate connections: 1
' Termination pseudostate connections: 3
'
' Final states: Completed, Rejected, Refunded.
'
' No self-transitions.
' No Unknown -> Refunded transition.
' No Completed -> Refunded transition.
' No additional payment states.
' No financial execution of FR-27.
'
' Review status: Static source and UML consistency review only.
' Rendering and executable testing have not been performed.

@enduml
~~~~

</details>

## 10. Design pay-a-bill sequence diagram

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated the initial end-to-end payment sequence, including inquiry, idempotency, fraud, reservation, dispatch, outcome processing, refund reference, callbacks, reconciliation and notifications. It contained 1,112 source lines and 16 participants.
- **Verdict** Fixed through [Entry 11](#11-design-pay-a-bill-sequence-simplification) and [Entry 12](#12-design-pay-a-bill-sequence-ordering-correction). The student reported an actual browser rendering failure: `java.lang.RuntimeException: Diagram too large for browser rendering: 3470x12786 (max 8192; override via the maxSvgSize option, or set it to 0 to disable this check)`. Excessive rendered interactions required simplification, not merely a smaller font.
- **Associated files** `docs/design/03-pay-bill-sequence.puml`.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

You are a software architect assisting with the Phase 1 Design Pack for PayLink.

The revised use-case diagram, revised domain class diagram and payment state diagram have been accepted at the source-review level.

We will now generate the sequence diagram for the "Pay a Bill" use case, following the UML principles from Lab 1, structured prompting from Lab 2 and augmented design methodology from Lab 5.

**2. Task**

Generate a complete UML sequence diagram using PlantUML that represents the PayLink bill inquiry and wallet-funded payment process, including successful payments, validation failures, duplicate requests, definitive biller refusals, timeouts and asynchronous TopUpNet callbacks.

The sequence diagram must be consistent with the accepted domain class diagram and the official payment lifecycle.

**3. Input**

Use the existing documents and accepted design artifacts:

- Official PayLink student brief, particularly Sections 2.2, 2.4, 2.5, 2.6 and 2.7.
- requirements.md, including functional requirements, acceptance criteria and business rules.
- Team alignment document.
- Design Foundation Revision 2.
- 01-use-case.puml.
- 02-domain-class.puml.
- 05-payment-state.puml.
- Labs 1, 2 and 5.

Consider the following participants:

- Customer or authorized Agent.
- PaymentController or equivalent REST inbound adapter.
- PaymentService.
- Biller Catalog.
- PaymentRequestIdentity or an application-level idempotency mechanism.
- Fraud Checks.
- FeeRule and FeeStrategy.
- CommissionPolicy.
- Wallet or WalletService.
- Payment and PaymentState.
- BillerAdapterFactory.
- BillerGateway and the selected biller adapter.
- External Biller.
- PostgreSQL persistence or repository boundary.
- Audit facility.
- Durable event publisher.
- Retry Scheduler.
- NotificationService.

These are candidate participants. Combine closely related responsibilities where appropriate to keep the diagram readable, while maintaining clear architectural boundaries.

Preserve the following accepted design concepts:

- BillDetails represents normalized information returned by the external biller.
- BillInquiry represents the customer-reviewed quote, including the PayLink service fee and total.
- PaymentRequestIdentity belongs to the application layer.
- Payment delegates transition validation to PaymentState.
- PaymentFinancialRecord records realized fee income and applicable commission expense.
- CommissionPolicy calculates commission but does not directly credit wallets.
- NotificationService coordinates independent notification delivery.

**4. Constraints**

**A. Bill inquiry and confirmation**

1. Authenticate and authorize the requester.
2. Allow the customer or authorized agent to select an active biller service and supply its required input fields.
3. Validate the service configuration and supplied information.
4. Select the appropriate biller adapter using the configured adapter code.
5. Obtain normalized BillDetails from the biller.
6. If the inquiry fails, return a clear error and do not initiate a payment.
7. Calculate the applicable service fee using FeeStrategy and promotional rules.
8. Construct and return BillInquiry containing the bill principal, service fee and total.
9. Wait for explicit customer or agent payment confirmation.
10. Do not automatically repeat the external inquiry during confirmation unless required by an approved quote-validity policy.

Keep TopUpNet's exact inquiry or quote contract explicitly provisional.

**B. Idempotency**

- The confirmed payment request must include an idempotency key.
- Scope the proposed idempotency key to the authenticated initiating actor.
- Compare the normalized request fingerprint.
- If the same key and same request are received again, return the existing payment result or appropriate in-progress response without repeating financial operations.
- If the same key is reused with different request details, reject the conflicting request.
- Protect concurrent duplicate requests using an atomic uniqueness mechanism.
- Perform idempotency validation before quote consumption, fund reservation or biller payment submission.
- Create the Initiated payment and initial PaymentStateChange record only once.

**C. Fraud checks and fund reservation**

- Validate the applicable account status, payment limits, velocity rule, biller-service limits and available funds.
- Preserve the Basic daily limit of EGP 5,000 and Verified daily limit of EGP 30,000.
- Preserve the single-payment range of EGP 5 to EGP 10,000.
- Preserve the velocity rule of more than five payments within 60 seconds causing a ten-minute block.
- Leave unresolved limit calculation and velocity-counting policies explicitly provisional.
- Reject invalid payments before contacting the biller for payment submission.
- A rejected payment transitions from Initiated to Rejected without holding or deducting funds.
- Use PostgreSQL row locking and an atomic transaction to protect concurrent payment validation and wallet reservation.
- Ensure two concurrent payments cannot overspend the same wallet or bypass the applicable daily limit.
- Derive available and held wallet balances from immutable ledger movements.
- Reserve the total amount, including the service fee.
- Create exactly one FundHold and its ledger and audit records.
- Transition Initiated to FundsHeld atomically with the reservation.
- Commit the reservation transaction before performing the external biller payment request.

Do not hold database locks open while waiting for external network responses.

**D. Biller submission**

- Submit only the bill principal to the biller, not the total wallet charge including PayLink fees.
- Use a stable unique payment reference.
- Use the appropriate BillerGateway implementation selected through the adapter factory.
- Preserve the official FundsHeld-to-SentToBiller transition.
- Coordinate dispatch tracking and state persistence so an immediate response or callback cannot bypass SentToBiller.
- Do not imply that the payment request is submitted twice.
- Keep durable dispatch recovery and definitively failed dispatch behavior consistent with the documented unresolved lifecycle questions.
- Do not invent new payment states or unauthorized transitions.

**E. Definitive success**

When the biller confirms success:

- Validate the current payment state and active hold.
- Lock the relevant payment, hold and wallet records within an atomic transaction.
- Capture the existing held funds exactly once.
- Do not deduct the available balance a second time.
- Record the corresponding immutable ledger entry.
- Recognize PayLink's service fee income.
- Calculate or use the preserved commission snapshot for eligible agent-assisted payments.
- Credit the agent wallet with 40% of the applicable service fee only upon confirmed completion.
- Create exactly one PaymentFinancialRecord.
- Record the Completed state, payment history and audit records.
- Persist the durable PaymentCompleted event within the same transaction.
- Commit before publishing the event or delivering notifications.

**F. Definitive failure**

When the biller definitively refuses the payment:

- Preserve the normalized refusal reason and relevant provider error information.
- Transition SentToBiller or Unknown to Failed, as appropriate.
- Record the failure history, audit information and durable failure event.
- Invoke the automatic failed-payment refund workflow.
- Represent the refund workflow with a UML ref interaction referencing 04-refund-sequence.puml, which will be generated separately.
- Do not require customer or support approval.
- Do not duplicate the detailed refund logic unnecessarily.
- Ensure the payment reaches Refunded only after the hold release commits successfully.
- Return or communicate a clear customer-facing failure reason.

**G. Timeout and Unknown handling**

- A live biller request receiving no answer within ten seconds transitions to Unknown.
- Preserve the full held amount.
- Return a processing status and payment reference to the requester.
- Schedule up to three status queries after 1, 5 and 15 minutes.
- Query the original payment's status; never blindly resubmit the financial payment.
- If a later query confirms success or refusal, reuse the appropriate outcome-finalization behavior.
- After three inconclusive queries, remain Unknown and await reconciliation.
- Authoritative settlement evidence may resolve Unknown.
- Never refund an unresolved Unknown payment automatically.

**H. TopUpNet asynchronous callbacks**

- TopUpNet's initial accepted response is not final success.
- Under the provisional design, retain SentToBiller while awaiting the final callback.
- Preserve held funds.
- Return a processing response without waiting for the callback.
- Model the callback as a separate asynchronous interaction that can occur after the original request completes.
- Validate the callback and correlate it to the original payment.
- Record the callback processing result.
- Ignore and log duplicates without repeating captures, releases, commissions or notifications.
- Protect against concurrent callback, retry and reconciliation processing.
- A definitive callback may resolve SentToBiller or Unknown using the same outcome-finalization logic.
- Keep the final-callback deadline unresolved.
- Do not add Accepted or Pending to PaymentStatus.

**I. Notifications**

- NotificationService processes committed payment outcome events independently.
- SMS and push are mandatory on confirmed completion or failure.
- Support email and message templates.
- Failure notifications must contain a clear refusal reason.
- Notification failures must not reverse or roll back a financial transaction.
- Failed deliveries receive three retries and are then marked Undelivered.
- Do not send definitive outcome notifications for Unknown payments.
- Do not claim a failed payment's funds have been returned before its release commits.

**J. UML and readability**

- Use valid PlantUML sequence diagram syntax.
- Use meaningful participant names consistent with the accepted class diagram.
- Use appropriate synchronous messages, asynchronous messages and return messages.
- Use alt, else, opt, loop, group and ref fragments where appropriate.
- Clearly distinguish mutually exclusive branches.
- Rejected, duplicate and conflicting requests must not accidentally fall through into payment processing.
- Show transaction boundaries clearly.
- Avoid showing external network operations inside financial database transactions.
- Use referenced interactions to avoid repeating identical success, failure or refund logic.
- Do not introduce unnecessary framework or infrastructure details.
- Use concise notes and source comments.
- Preserve all relevant functional requirements and unresolved assumptions.
- Do not modify previously accepted diagrams or repository files.

**5. Expected Output**

Return only one complete PlantUML sequence diagram source code block beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/03-pay-bill-sequence.puml

Before returning the source, verify:

1. Correct chronological message order.
2. Correct participant responsibilities.
3. Consistency with the domain class diagram.
4. Consistency with all nine official payment transitions.
5. Correct transaction boundaries and concurrency protection.
6. Correct ledger accounting and fund reservation.
7. Correct distinction between bill principal and total wallet charge.
8. Correct idempotency and duplicate callback protection.
9. Correct timeout and asynchronous behavior.
10. Correct commission and fee recognition.
11. Correct handling of failed payments and independent notifications.
12. Valid PlantUML syntax and readable layout.

Do not claim that rendering or executable testing has been performed unless it actually has.

Do not generate the separate refund sequence diagram, ER diagram or backend implementation code at this stage.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/03-pay-bill-sequence.puml
' Diagram: UML Sequence Diagram - Pay a Bill
' Baseline: Design Foundation Revision 2 and accepted diagrams
' Sources: Official Student Brief Sections 2.2, 2.4-2.7,
' requirements.md, Team Alignment and Labs 1, 2 and 5.
'
' Application participants represent conceptual JavaScript contracts.
' Durable work and dispatch coordination are proposed mechanisms.
' Unresolved business and integration policies remain unapproved.

title PayLink - Pay a Bill

skinparam shadowing false
skinparam defaultFontSize 12
skinparam sequenceMessageAlign center
skinparam responseMessageBelowArrow true

hide footbox
autonumber

' ==================== Participants ====================

actor "Customer or\nAuthorized Agent" as Requester

boundary "PaymentController\nREST Inbound Adapter" as API

control "PaymentService" as PS

participant "Biller Catalog" as Catalog
participant "FeeRule / FeeStrategy\nCommissionPolicy" as Fees
participant "Fraud Checks" as Fraud

participant "Payment /\nPaymentState" as Payment
participant "Wallet /\nFundHold" as Wallet

participant "BillerAdapterFactory" as Factory
participant "Selected BillerGateway\n(Adapter)" as Gateway

participant "External Biller" as Biller

database "Persistence Boundary\nPostgreSQL" as DB

control "Durable Work /\nRetry Scheduler" as Work

participant "Reconciliation" as Reconciliation

control "NotificationService" as Notify
participant "NotificationGateway" as NotificationGateway

' Audit records, immutable ledger entries and durable events
' are persisted through the persistence boundary.
' PaymentService coordinates the transaction boundaries.
' External protocols remain hidden behind BillerGateway.

' ============================================================
' 1. Authentication and Bill Inquiry
' ============================================================

== Bill Inquiry and Fee Review ==

Requester -> API : Authenticate and select biller service
API -> API : Validate authentication and authorization

break Authentication or authorization fails
    API --> Requester : Access denied
end

Requester -> API : Submit bill inquiry(serviceId, accountInputs)
API -> PS : inquireBill(customer, serviceId, accountInputs)

PS -> Catalog : Retrieve active biller service
Catalog --> PS : Service configuration and required inputs

PS -> Catalog : Validate service and supplied inputs
Catalog --> PS : Validation result

break Invalid inputs or inactive service
    PS --> API : Clear validation error
    API --> Requester : Inquiry rejected
end

PS -> Factory : Resolve adapter(adapterCode)
Factory --> PS : Selected BillerGateway

PS -> Gateway : inquire(service, accountInputs)
Gateway -> Biller : Provider-specific bill inquiry
Biller --> Gateway : Inquiry response or error
Gateway --> PS : Normalized BillDetails or inquiry error

note over PS,Gateway
    BillDetails contains external bill information,
    not PayLink fees or quote validity.

    TopUpNet's exact inquiry or quote contract
    remains provisional.
end note

break Inquiry fails
    PS --> API : Customer-facing inquiry error
    API --> Requester : Unable to retrieve bill details
    note over PS,DB
        No Payment or FundHold is created.
    end note
end

PS -> Fees : Calculate applicable service fee(billPrincipal)
Fees -> Fees : Evaluate applicable promotion
Fees -> Fees : Select and execute FeeStrategy
Fees --> PS : Service fee and pricing snapshot

PS -> PS : Construct BillInquiry\nTotal = principal + service fee

PS -> DB : Persist BillInquiry and pricing snapshot
DB --> PS : Inquiry saved

PS --> API : BillInquiry
API --> Requester : Display principal, fee and total

note over Requester,PS
    Explicit confirmation is required.
    No money is reserved during inquiry.

    Quote expiry, reuse and reconfirmation
    policies remain unresolved.
end note

' ============================================================
' 2. Payment Confirmation and Idempotency
' ============================================================

== Explicit Payment Confirmation ==

Requester -> API : Confirm payment(inquiryId, idempotencyKey)

API -> API : Revalidate authenticated initiating actor

break Authentication fails or key is missing
    API --> Requester : Request rejected
end

API -> PS : initiatePayment(inquiryId, requestIdentity)

PS -> PS : Construct PaymentRequestIdentity\nNormalize request fingerprint

note over PS,DB
    Proposed idempotency scope:
    authenticated initiating actor + key.

    Request identity is application metadata,
    not part of Payment's domain responsibility.
end note

PS -> DB : BEGIN reservation transaction

PS -> DB : Atomically serialize actor/key access\nand look up existing request identity

DB --> PS : Existing payment and fingerprint, or no match

break Idempotency key already exists

    alt Same request fingerprint
        PS -> DB : Read existing committed payment result
        DB --> PS : Payment reference and current result

        PS -> DB : COMMIT read-only path

        PS --> API : Existing result or in-progress response
        API --> Requester : Original payment reference and result

    else Different request fingerprint
        PS -> DB : ROLLBACK

        PS --> API : Idempotency conflict
        API --> Requester : Key already used for a different request
    end

end

note over PS,DB
    Enforce a unique persisted actor/key combination.
    Concurrent duplicates must wait for or reuse
    the existing committed payment.

    No duplicate quote consumption, reservation,
    payment creation or biller submission.
end note

PS -> DB : Lock and load confirmed BillInquiry
DB --> PS : Inquiry, ownership and pricing snapshot

PS -> PS : Validate quote ownership and confirmed amounts\nApply approved quote-validity rules

break Quote or request authorization is invalid
    PS -> DB : ROLLBACK
    PS --> API : Invalid quote or authorization error
    API --> Requester : Payment cannot be initiated
end

note over PS,Catalog
    Use the previously reviewed inquiry.
    Do not automatically repeat the external inquiry.
end note

opt Eligible agent-assisted payment
    PS -> Fees : calculateCommission(serviceFee)
    Fees --> PS : Calculated commission and policy version
end

note over PS,Fees
    Default agent commission = 40% of service fee.

    Calculate and preserve the commission snapshot.
    No wallet credit occurs at this stage.

    Agent funding wallet and customer authorization
    policies remain unresolved.
end note

PS -> Payment : Create payment in Initiated

Payment -> Payment : Initialize current PaymentState

PS -> DB : Persist Payment and request identity\nRecord initial PaymentStateChange

' The unique payment insertion and initial state record
' occur once within the reservation transaction.

' ============================================================
' 3. Fraud Checks and Atomic Fund Reservation
' ============================================================

== Validate and Reserve Wallet Funds ==

PS -> DB : Lock applicable account and limit subjects\nLock paying wallet in consistent order

DB --> PS : Locked account and wallet context

PS -> DB : Load applicable limits, payment usage,\nvelocity history and immutable ledger entries

DB --> PS : Current validation context and ledger movements

PS -> Wallet : Derive available and held balances
Wallet --> PS : Available balance and held balance

PS -> Catalog : Validate current service availability\nand applicable service amount limits

Catalog --> PS : Service validation result

PS -> Fraud : Evaluate fraud-rule chain\n(account, payment, limits, usage)

Fraud -> Fraud : Check blocked account
Fraud -> Fraud : Check single-payment limits
Fraud -> Fraud : Check daily payment limit
Fraud -> Fraud : Check velocity rule

Fraud --> PS : FraudDecision and rejection reason

PS -> Wallet : hasSufficientFunds(totalAmount)
Wallet --> PS : Sufficient or insufficient funds

note over Fraud,Wallet
    Basic daily limit: EGP 5,000.
    Verified daily limit: EGP 30,000.
    Single-payment range: EGP 5 to EGP 10,000.

    More than 5 payments within 60 seconds
    triggers a 10-minute account block.

    Limit amount basis, daily reset, counted states
    and velocity-counting policy remain unresolved.
end note

opt Velocity rule requires temporary blocking
    PS -> DB : Record temporary account block and audit
end

break Fraud or service checks fail, or funds are insufficient

    PS -> Payment : reject(reason)
    Payment -> Payment : Validate Initiated -> Rejected

    PS -> DB : Persist Rejected state,\nrejection reason and state history

    PS -> DB : COMMIT rejection transaction

    PS --> API : Rejected with clear reason
    API --> Requester : Payment rejected

    note over Payment,Wallet
        No FundHold is created.
        No money is deducted.
        No biller payment request is submitted.
    end note

end

PS -> Wallet : holdFunds(totalAmount)

PS -> Payment : holdFunds()
Payment -> Payment : Validate Initiated -> FundsHeld

PS -> DB : Persist one active FundHold

PS -> DB : Append immutable FundHold ledger entry\nAvailable delta = -totalAmount\nHeld delta = +totalAmount

PS -> DB : Persist FundsHeld and state history

PS -> DB : Record financial audit\nand durable dispatch work

PS -> DB : COMMIT reservation transaction

DB --> PS : Reservation committed

note over Payment,DB
    Hold amount = bill principal + service fee.

    Reservation, ledger entry, state history,
    audit and dispatch work commit atomically.

    Row locking serializes competing wallet reservations
    and applicable account-level limit checks.

    No external network call occurs while
    financial transaction locks are held.
end note

' ============================================================
' 4. Dispatch and Independent Outcome Processing
' ============================================================

== Biller Submission and Outcome Processing ==

note over PS,Work
    The following interaction operands are independent.

    The original request, callbacks, retries,
    reconciliation and notification processing
    may overlap in time.

    Returning the original response does not
    wait for later asynchronous interactions.
end note

par Original request and biller dispatch

    PS -> Factory : Resolve configured payment adapter
    Factory --> PS : Selected BillerGateway

    PS -> Work : Claim committed dispatch work

    Work -> DB : Atomically claim dispatch attempt
    DB --> Work : Dispatch claim result

    alt Dispatch successfully claimed

        Work --> PS : Dispatch authorized

        PS -> Gateway : submitPayment(reference, service,\naccountInputs, billPrincipal, inquiryReference)

        note over Gateway,Biller
            Submit only the bill principal.

            Use the stable unique payment reference.
            PayLink's service fee is not sent to the biller.
        end note

        Gateway ->> Biller : Submit financial payment once

        alt Request dispatch confirmed

            Gateway -> PS : Request-sent signal\n(reference)

            note over PS,Gateway
                The request-sent signal is a proposed
                internal dispatch coordination mechanism.

                Early responses are buffered.
                Early callbacks may be recorded durably.

                No outcome may bypass SentToBiller.
            end note

            group Atomic dispatch-state transaction

                PS -> DB : BEGIN
                PS -> DB : Lock payment and dispatch record

                PS -> Payment : markSent()
                Payment -> Payment : Validate FundsHeld -> SentToBiller

                PS -> DB : Persist SentToBiller,\nstate history and dispatch evidence

                PS -> DB : COMMIT

            end

            alt Definitive response received

                Biller --> Gateway : Confirmed or refused

                Gateway --> PS : Normalized BillerOutcome\nwith provider reference and refusal reason

                PS -> DB : Persist durable outcome work
                DB --> PS : Outcome work committed

                PS ->> Work : Signal outcome availability

                PS -> Work : Await committed initial outcome result
                Work --> PS : Completed, Failed or Refunded

                PS --> API : Committed result and reference
                API --> Requester : Payment result\nand clear failure reason if applicable

            else No answer within configured 10-second timeout

                Gateway --> PS : Indeterminate outcome (timeout)

                PS -> DB : Persist durable timeout outcome work
                DB --> PS : Outcome work committed

                PS ->> Work : Signal timeout outcome

                PS -> Work : Await committed timeout processing
                Work --> PS : Current committed payment result

                PS --> API : Reference and processing status\n(Unknown if unresolved)

                API --> Requester : Payment is being processed

            else TopUpNet returns initial acceptance

                Biller --> Gateway : Accepted

                Gateway --> PS : BillerOutcome(Accepted)

                PS -> DB : Record acceptance evidence\nwithout completing the payment

                DB --> PS : Acceptance recorded

                PS -> DB : Read current committed payment state
                DB --> PS : Current state and payment reference

                PS --> API : Processing response and reference
                API --> Requester : Awaiting final payment outcome

                note over Payment,Gateway
                    Provisional behavior:
                    Accepted remains SentToBiller.

                    Funds remain held.
                    Do not wait for the callback.

                    A racing definitive callback may
                    already have resolved the payment.

                    Final-callback deadline remains unresolved.
                end note

            end

        else Dispatch cannot be confirmed

            Gateway --> PS : Dispatch failure or uncertain dispatch

            PS -> DB : Record dispatch failure or uncertainty
            PS ->> Work : Retain unresolved dispatch work

            PS --> API : Unresolved payment reference
            API --> Requester : Payment requires further processing

            note over Payment,Work
                Retain FundsHeld until the dispatch
                situation is safely established.

                Definitive inability to dispatch and
                crash recovery remain unresolved.

                No direct FundsHeld-to-Failed or
                FundsHeld-to-Refunded transition.

                Never blindly resubmit the payment.
            end note

        end

    else Dispatch already claimed or processed

        Work --> PS : Existing dispatch result

        PS -> DB : Read current committed payment result
        DB --> PS : Existing payment reference and status

        PS --> API : Existing result or processing status
        API --> Requester : Payment reference and status

    end

else Independent asynchronous outcome sources

    loop As callback, retry or reconciliation events occur

        alt TopUpNet sends asynchronous callback

            Biller ->> API : Payment callback(reference, eventId, outcome)

            API -> PS : Handle asynchronous callback

            PS -> Gateway : Validate and normalize callback
            Gateway --> PS : Validation result and normalized outcome

            group Atomic callback-ingestion transaction

                PS -> DB : BEGIN

                PS -> DB : Correlate payment and atomically\ncheck callback identity

                DB --> PS : Correlation and deduplication result

                alt Invalid or unmatched callback

                    PS -> DB : Record BillerCallbackRecord\nwith rejection or unmatched result

                    PS -> DB : Record diagnostic audit
                    PS -> DB : COMMIT

                    PS --> API : Callback rejected or unprocessed
                    API --> Biller : Appropriate callback response

                else Duplicate callback

                    PS -> DB : Log duplicate callback receipt

                    PS -> DB : COMMIT

                    PS --> API : Duplicate acknowledged
                    API --> Biller : Acknowledgment

                    note over PS,DB
                        No repeated state transition,
                        capture, release, commission
                        or outcome notification.
                    end note

                else New valid correlated callback

                    PS -> DB : Persist BillerCallbackRecord\nand durable normalized outcome work

                    PS -> DB : COMMIT

                    PS ->> Work : Signal callback outcome availability

                    PS --> API : Callback recorded
                    API --> Biller : Acknowledgment

                end

            end

            ' Exact callback authentication, event identity and
            ' acknowledgment contracts remain unresolved.
            '
            ' Callback deduplication is enforced atomically.
            ' A callback can be recorded before SentToBiller,
            ' but finalization must wait for valid dispatch evidence.
            '
            ' Its final processing result is recorded by the
            ' common outcome-finalization transaction below.

        else Scheduled Unknown-payment status query is due

            Work -> DB : Read current payment status\nand claim due PaymentRetry

            DB --> Work : Current state and retry attempt

            opt Payment is Unknown and retry budget remains

                Work -> PS : Execute scheduled status query

                PS -> Factory : Resolve original biller adapter
                Factory --> PS : Selected BillerGateway

                PS -> Gateway : queryStatus(originalPaymentReference)

                Gateway -> Biller : Query original payment status
                Biller --> Gateway : Status result or inconclusive response

                Gateway --> PS : Normalized BillerOutcome

                PS -> DB : Persist retry result\nand durable outcome work

                DB --> PS : Retry result committed

                PS ->> Work : Signal status-query outcome

                note over Gateway,Biller
                    This is a status query,
                    not another financial submission.
                end note

            end

            ' Claim retry attempts uniquely per payment.
            ' Do not start further queries after resolution.
            ' A result from an already-running query is still
            ' subject to the shared outcome-state guards.

        else Authoritative settlement evidence becomes available

            Reconciliation -> DB : Read local payments and settlement records

            DB --> Reconciliation : Comparison data

            Reconciliation -> Reconciliation : Compare reference, principal and status

            Reconciliation -> DB : Persist ReconciliationResult

            alt Unknown payment with authoritative outcome evidence

                Reconciliation -> DB : Persist durable normalized outcome work

                DB --> Reconciliation : Outcome work committed

                Reconciliation ->> Work : Signal reconciliation outcome

            else Conflicting final state or inconclusive evidence

                Reconciliation -> DB : Record discrepancy or unresolved result

                note over Reconciliation,DB
                    Do not silently change a final state.

                    Missing data in an incomplete settlement
                    file does not establish non-payment.
                end note

            end

        end

    end

else Shared outcome finalization

    loop Committed outcome work becomes available

        Work -> DB : Claim outcome work
        DB --> Work : Payment reference and normalized outcome

        Work -> PS : processBillerOutcome(payment, outcome)

        group Atomic outcome-finalization transaction

            PS -> DB : BEGIN

            PS -> DB : Lock payment and relevant outcome record

            DB --> PS : Current state, dispatch evidence\nand processing information

            alt Payment is FundsHeld and dispatch is not finalized

                PS -> DB : Defer outcome processing
                PS -> DB : COMMIT

                note over PS,Work
                    Retain durable outcome work.

                    Resume only when the required
                    SentToBiller transition is committed.

                    Dispatch recovery remains unresolved.
                end note

            else Duplicate, stale or already-resolved outcome

                PS -> DB : Record ignored outcome and audit

                PS -> DB : Mark outcome work processed\nand update callback result if applicable

                PS -> DB : COMMIT

                note over Payment,DB
                    No additional financial movements.
                    Conflicting definitive evidence is
                    retained for reconciliation or investigation.
                end note

            else Definitive success from SentToBiller or Unknown

                PS -> DB : Lock active hold and affected wallets\nin consistent order

                DB --> PS : Active hold and wallet context

                PS -> Payment : Validate completion guards

                PS -> Wallet : captureFunds(activeHold)

                PS -> DB : Mark FundHold Captured

                PS -> DB : Append immutable HoldCapture ledger entry\nAvailable delta = 0\nHeld delta = -totalAmount

                opt Eligible agent-assisted payment with positive commission

                    PS -> Wallet : creditFunds(calculatedCommission)

                    PS -> DB : Append CommissionCredit ledger entry\nto participating agent's wallet

                end

                PS -> DB : Create immutable PaymentFinancialRecord\nGross fee income = serviceFee\nCommission expense = actual credited commission

                PS -> Payment : complete(outcome)

                Payment -> Payment : Delegate transition validation\nSentToBiller or Unknown -> Completed

                PS -> DB : Persist Completed and state history

                PS -> DB : Record fee, capture and commission audits

                PS -> DB : Persist durable PaymentCompleted event

                PS -> DB : Mark outcome work processed\nand update callback result if applicable

                PS -> DB : COMMIT completion transaction

                DB --> PS : Completed committed

                PS --> Work : Committed completion result

                PS ->> Work : Signal committed PaymentCompleted event

                note over Wallet,DB
                    Capture existing held funds once.

                    Do not deduct available balance again.

                    Exactly one PaymentFinancialRecord.
                    Exactly one applicable commission credit.
                    No artificial platform wallet.
                end note

            else Definitive refusal from SentToBiller or Unknown

                PS -> Payment : fail(outcome)

                Payment -> Payment : Delegate transition validation\nSentToBiller or Unknown -> Failed

                PS -> DB : Persist Failed, normalized reason,\nprovider error information and state history

                PS -> DB : Record failure audit

                PS -> DB : Persist durable PaymentFailed event\nand automatic hold-release work

                PS -> DB : Mark outcome work processed\nand update callback result if applicable

                PS -> DB : COMMIT failure transaction

                DB --> PS : Failed committed

                PS --> Work : Committed failure result

                PS ->> Work : Signal committed PaymentFailed event

                ref over PS,Payment,Wallet,DB
                    Automatic Failed-Payment Refund
                    /docs/design/04-refund-sequence.puml

                    Release the existing hold atomically.
                    Failed -> Refunded only after successful release.
                    No customer or support approval.
                end ref

                note over Payment,DB
                    If hold release cannot commit,
                    retain Failed and retry safely.

                    Never report Refunded before
                    the release transaction commits.
                end note

            else Initial live-request timeout while SentToBiller

                PS -> Payment : markUnknown()

                Payment -> Payment : Validate SentToBiller -> Unknown

                PS -> DB : Persist Unknown and state history

                PS -> DB : Persist status-query scheduling work

                PS -> DB : Mark timeout work processed

                PS -> DB : COMMIT timeout transaction

                DB --> PS : Unknown committed

                PS --> Work : Processing result (Unknown)

                PS ->> Work : Schedule status queries

                note over Payment,Work
                    Retain the full active hold.

                    Query after 1, 5 and 15 minutes,
                    up to three attempts.

                    Absolute versus successive timing
                    remains unresolved.

                    No automatic refund.
                end note

            else Inconclusive status query while Unknown

                PS -> DB : Record inconclusive retry result

                alt Fewer than three status queries completed

                    PS -> DB : Schedule next status query

                else Three status queries completed

                    PS -> DB : Mark retry work exhausted

                    note over Payment,Work
                        Remain Unknown.
                        Retain held funds.
                        Await reconciliation or a definitive callback.
                    end note

                end

                PS -> DB : Mark outcome work processed
                PS -> DB : COMMIT

                PS --> Work : Unresolved outcome

            else Non-definitive acceptance or other non-transitioning event

                PS -> DB : Record relevant outcome information

                PS -> DB : Mark outcome work processed\nand update callback result if applicable

                PS -> DB : COMMIT

                PS --> Work : Payment state unchanged

            end

        end

        note over PS,DB
            If a required transaction operation fails,
            roll back its financial and state changes.

            Retain unfinished durable work for safe recovery.

            Payment-row locking and guarded transitions
            serialize callback, retry and reconciliation outcomes.
        end note

    end

else Independent payment outcome notifications

    loop Committed PaymentCompleted or PaymentFailed events

        Work -> DB : Read committed durable outcome event
        DB --> Work : Event, payment reference and recipient

        Work ->> Notify : Publish committed payment outcome event

        Notify -> DB : Atomically create or retrieve notifications\nusing unique event and channel identity

        DB --> Notify : Notification records

        note over Notify,NotificationGateway
            SMS and push are mandatory on
            completion and confirmed failure.

            Email and message templates are supported.
            Email delivery triggers remain unresolved.

            Duplicate events do not create
            duplicate notification records.
        end note

        loop Each required notification channel independently

            Notify -> Notify : Render channel-specific NotificationTemplate

            Notify -> DB : Persist rendered notification content

            note over Notify
                Failure messages include the
                customer-facing refusal reason.

                Do not claim funds were returned
                unless the hold release has committed.
            end note

            loop Initial attempt and up to three retries while Pending

                Notify -> NotificationGateway : deliver(notification)

                NotificationGateway --> Notify : Delivery result

                alt Delivery succeeds

                    Notify -> Notify : Notification.markDelivered()

                    Notify -> DB : Persist Delivered status

                else Delivery fails and retries remain

                    Notify -> Notify : Record delivery failure\nand scheduleRetry()

                    Notify -> DB : Persist retry status and diagnostics

                    Notify ->> Work : Schedule next notification attempt

                else Third retry fails

                    Notify -> Notify : Notification.markUndelivered()

                    Notify -> DB : Persist Undelivered and failure details

                end

            end

        end

        note over Payment,Notify
            Notification delivery happens after
            financial and outcome transactions commit.

            Delivery failure never reverses a payment.

            Unknown payments generate no definitive
            success or failure notification.
        end note

    end

end

' ============================================================
' 5. Financial and Architectural Constraints
' ============================================================
'
' All monetary values use exact-decimal Money.
'
' Wallet balances are derived from immutable ledger entries.
' Reservation, capture, release and commission movements
' must not overwrite independently stored wallet balances.
'
' Financial movement, corresponding audit, applicable
' state history and durable event records commit atomically.
'
' Consistent locking order must be shared by reservation,
' completion and failed-payment refund operations.
'
' Unique request identity, hold-per-payment, financial
' operation and financial-record constraints prevent duplicates.
'
' No external network operation occurs inside a financial
' database transaction.
'
' Durable dispatch coordination is a proposed design.
' The crash gap between external submission and durable
' dispatch confirmation remains subject to clarification.
' Stable references alone do not guarantee provider idempotency.
'
' An outcome arriving before SentToBiller must not bypass
' the official dispatch transition.
'
' PaymentService coordinates application behavior.
' Payment delegates lifecycle rules to current PaymentState.
' BillerGateway isolates external provider protocols.
' CommissionPolicy calculates but does not credit commission.
' NotificationService manages delivery through its outbound port.
'
' Selected design patterns:
' - Adapter: BillerGateway implementations.
' - Factory: BillerAdapterFactory.
' - Strategy: FeeStrategy and promotional fee calculation.
' - State: Payment and PaymentState.
' - Chain of Responsibility: fraud-rule evaluation.
' - Observer: committed payment outcome events.
'
' ============================================================
' Official Payment Lifecycle Traceability
' ============================================================
'
' 1. Initiated    -> FundsHeld
'    Atomic successful validation and reservation.
'
' 2. Initiated    -> Rejected
'    Failed validation or insufficient available funds.
'
' 3. FundsHeld    -> SentToBiller
'    Confirmed external request dispatch.
'
' 4. SentToBiller -> Completed
'    Definitive success and atomic financial finalization.
'
' 5. SentToBiller -> Failed
'    Definitive refusal with normalized failure reason.
'
' 6. SentToBiller -> Unknown
'    Live request timeout without an answer.
'
' 7. Unknown      -> Completed
'    Later authoritative success confirmation.
'
' 8. Unknown      -> Failed
'    Later definitive refusal or authoritative non-payment.
'
' 9. Failed       -> Refunded
'    Successful hold release in the referenced refund interaction.
'
' Completed, Rejected and Refunded remain final.
'
' Accepted is a BillerOutcomeType, not a PaymentStatus.
' Unknown never transitions directly to Refunded.
'
' FR-27 is a separate provisional request-review workflow.
' No completed-payment financial refund is introduced.
'
' ============================================================
' Functional Requirement Traceability
' ============================================================
'
' FR-3  [Must]   Ledger-derived available and held balances.
' FR-5  [Must]   Immutable ledger movements.
' FR-7  [Must]   Active biller service and required inputs.
' FR-8  [Must]   Bill inquiry, fee calculation and quote review.
' FR-9  [Must]   Explicitly confirmed wallet-funded payment.
' FR-10 [Must]   Atomic request identity and duplicate handling.
' FR-11 [Must]   Official eight-state, nine-transition lifecycle.
' FR-12 [Must]   Hold before dispatch; capture or release safely.
' FR-13 [Must]   Timeout, Unknown and three status queries.
' FR-14 [Must]   Asynchronous TopUpNet callback processing.
' FR-15 [Must]   Selected adapter for required biller integrations.
' FR-16 [Must]   FeeStrategy and promotional fee calculation.
' FR-17 [Should] Agent commission only on confirmed completion.
' FR-18 [Must]   Single-payment and daily limit enforcement.
' FR-19 [Should] Velocity checks and temporary account blocking.
' FR-20 [Must]   Persisted lifecycle and outcome history.
' FR-22 [Must]   SMS and push outcome notifications.
' FR-23 [Should] Three notification retries, then Undelivered.
' FR-25 [Must]   Atomic financial movements and audit records.
' FR-26 [Should] Settlement comparison and authoritative outcomes.
'
' ============================================================
' Hard Case Coverage - Student Brief Section 2.7
' ============================================================
'
' HC-1: Same payment request twice.
'       Return existing payment without duplicate charge.
'
' HC-2: ElectroCo responds after 12 seconds.
'       Transition to Unknown at the configured timeout;
'       retain funds and process later definitive evidence.
'
' HC-3: AquaCo refuses with an error code.
'       Preserve clear refusal reason and release the hold.
'
' HC-4: Concurrent payments exceed available wallet funds.
'       Atomic locking permits only affordable reservations.
'
' HC-5: SMS provider unavailable.
'       Financial completion remains committed.
'       Retry delivery and mark Undelivered if exhausted.
'
' HC-6: Duplicate TopUpNet success callback.
'       Ignore and log duplicate without repeated effects.
'
' HC-7: Settlement reports payment inconsistent with Failed.
'       Record discrepancy without silently changing the state.
'
' HC-8: New biller integration.
'       Resolve through adapter configuration and factory.
'
' ============================================================
' Unresolved Decisions
' ============================================================
'
' - Agent-assisted paying wallet and authorization.
' - Quote validity, reuse and TopUpNet inquiry contract.
' - Daily-limit basis, timezone and counted payment states.
' - Velocity-counting and blocking policy.
' - Monetary rounding and promotion overlap.
' - Idempotency retention and precise response replay semantics.
' - Durable dispatch recovery and definitive dispatch failure.
' - Provider callback authentication and deduplication identity.
' - TopUpNet final-callback deadline.
' - Absolute versus successive retry intervals.
' - Authoritative settlement evidence requirements.
' - Email notification triggers and notification retry timing.
'
' These decisions remain provisional or unresolved according
' to Design Foundation Revision 2.
'
' Review status:
' Static chronological, architectural, lifecycle and UML review.
' Rendering and executable testing have not been performed.

@enduml
~~~~

</details>

## 11. Design pay-a-bill sequence simplification

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Reduced the diagram to 355 source lines and 12 participants by consolidating related responsibilities and database operations while preserving financial and lifecycle rules.
- **Verdict** Fixed in [Entry 12](#12-design-pay-a-bill-sequence-ordering-correction). The simplified response to [Entry 10](#10-design-pay-a-bill-sequence-diagram) still invoked protected inquiry functionality before the authorization failure branch and placed independent refund/notification processing after the outcome loop. Successful rendering was not established.
- **Associated files** `docs/design/03-pay-bill-sequence.puml`.
- **Correction of** [Entry 10](#10-design-pay-a-bill-sequence-diagram).

<details>
<summary>Actual prompt</summary>

~~~~text
**Context / Role**

I attempted to render your generated PayLink pay-a-bill sequence diagram, but it failed with the following error:

java.lang.RuntimeException: Diagram too large for browser rendering: 3470x12786 (max 8192; override via the maxSvgSize option, or set it to 0 to disable this check)

The generated source contains 1,112 lines and 16 participants. It is excessively detailed for an academic sequence diagram.

**Task**

Regenerate the pay-a-bill sequence diagram as a significantly simpler, more readable PlantUML diagram without losing essential functional requirements or financial safety rules.

**Constraints**

- Target approximately 200–300 source lines, including comments.
- Target no more than 10–12 participants and approximately 60–75 message arrows.
- Aim for rendered dimensions below 6,000 pixels in both directions, without relying on scaling or disabling renderer limits.
- Combine closely related participants where architecturally appropriate.
- Remove repetitive database operations, return messages, implementation details and lengthy notes.
- Represent atomic database operations using concise grouped messages.
- Preserve bill inquiry, fee calculation, customer confirmation and idempotency.
- Preserve fraud checks, insufficient-funds rejection and concurrency-safe fund reservation.
- Reserve the total amount but submit only the bill principal.
- Preserve all eight official payment states and nine permitted transitions.
- Preserve successful completion, fee income recognition and applicable agent commission.
- Use a UML ref fragment referencing 04-refund-sequence.puml for automatic failed-payment refunds.
- Preserve the 10-second timeout, Unknown status, retained funds and status queries after 1, 5 and 15 minutes.
- Represent TopUpNet acceptance and subsequent asynchronous callbacks concisely.
- Preserve duplicate callback protection and shared outcome-finalization behavior.
- Ensure callbacks, retries and reconciliation cannot cause duplicate financial operations.
- Represent reconciliation and notification processing at a high level rather than showing every internal operation.
- Preserve SMS and push notifications, clear failure reasons, email support and three notification retries.
- Do not show notification delivery as part of the financial database transaction.
- Use asynchronous committed outcome events without making the request wait unnecessarily for background workers.
- Keep unresolved business decisions provisional.
- Maintain consistency with the accepted use-case, domain class and payment state diagrams.
- Do not introduce unauthorized payment states or transitions.
- Keep requirement traceability concise.

Do not simply remove comments or scale down the original diagram. Reduce the actual number of rendered interactions and simplify its visual structure.

**Expected Output**

Return only one complete, corrected PlantUML sequence diagram beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/03-pay-bill-sequence.puml

The result must be suitable for academic submission, easy to explain during the individual discussion, and substantially smaller than the previous version.

Do not claim successful rendering unless it has actually been verified.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/03-pay-bill-sequence.puml
' Diagram: UML Sequence Diagram - Pay a Bill
' Baseline: Design Foundation Revision 2 and accepted diagrams
' Sources: Official Student Brief Sections 2.2, 2.4-2.7
' UML guidance: Labs 1, 2 and 5

title PayLink - Pay a Bill

skinparam shadowing false
skinparam defaultFontSize 12

hide footbox
autonumber

actor "Customer or\nAuthorized Agent" as User
boundary "PaymentController" as API
control "PaymentService" as PS
participant "Biller Catalog" as Catalog
participant "Fees and\nCommissions" as Fees
participant "Fraud Checks" as Fraud
participant "Payment / Wallet\nDomain Objects" as Domain
participant "Biller Integration\nFactory + Gateway" as Integration
participant "External Biller" as Biller
database "PostgreSQL\nPersistence" as DB
control "Durable Work /\nRetry Scheduler" as Work
control "NotificationService" as Notify

' Combined lifelines simplify presentation without merging
' the responsibilities of the underlying classes.
' Audit and durable event persistence are included in DB operations.

== 1. Bill Inquiry and Fee Review ==

User -> API : Select biller and submit required inputs
API -> API : Authenticate and authorize requester
API -> PS : inquireBill(customer, service, inputs)

PS -> Catalog : Validate active service and required inputs

break Unauthorized requester or invalid service/input
    API --> User : Return clear validation error
end

PS -> Integration : Resolve adapter and inquire(service, inputs)
Integration -> Biller : Request bill details
Biller --> Integration : Inquiry response
Integration --> PS : BillDetails or normalized error

break Inquiry fails
    PS --> API : Inquiry error
    API --> User : Display clear error
end

PS -> Fees : Calculate fee using FeeStrategy and promotion
Fees --> PS : Applicable service fee

PS -> DB : Save BillInquiry(principal, fee, total)
PS --> API : Customer payment quote
API --> User : Display principal, fee and total

note over User,PS
    Explicit confirmation is required.
    No funds are held during inquiry.
    TopUpNet quote contract remains provisional.
end note

== 2. Confirmation and Idempotency ==

User -> API : Confirm payment(inquiryId, idempotencyKey)
API -> PS : Authorized request and initiating actor
PS -> PS : Construct PaymentRequestIdentity and fingerprint

group Atomic validation and reservation transaction

    PS -> DB : BEGIN; serialize actor/key access\nCheck existing request identity

    break Existing idempotency key
        PS -> DB : Compare fingerprint; close transaction
        alt Same fingerprint
            PS --> API : Existing payment result or processing status
        else Different fingerprint
            PS --> API : Idempotency conflict
        end
        API --> User : Return result without new charge
    end

    PS -> DB : Lock and validate existing inquiry
    break Invalid quote or unauthorized payment
        PS -> DB : ROLLBACK
        API --> User : Reject confirmation
    end

    PS -> Fees : Calculate applicable agent commission
    PS -> DB : Create Initiated payment and initial history once

    PS -> DB : Lock applicable accounts and paying wallet\nLoad ledger balances and payment usage

    PS -> Fraud : Evaluate account, service, payment limits\nand velocity-rule chain
    PS -> Domain : Check available funds against total amount

    note over Fraud,Domain
        Basic daily limit: 5,000 EGP.
        Verified daily limit: 30,000 EGP.
        Single payment: 5 to 10,000 EGP.
        More than 5 payments in 60 seconds:
        block account for 10 minutes.
    end note

    break Checks fail or funds are insufficient
        PS -> Domain : reject(reason)
        PS -> DB : Save Rejected, history and any required\naccount block/audit; COMMIT
        API --> User : Rejected with clear reason
    end

    PS -> Domain : Reserve total; transition to FundsHeld
    PS -> DB : Save one FundHold, ledger, history,\naudit and durable dispatch work; COMMIT

end

note over Domain,DB
    Total = principal + service fee.
    Hold: available -total, held +total.
    Row locking prevents overspending
    and concurrent daily-limit violations.
end note

== 3. Biller Submission ==

PS -> DB : Atomically claim committed dispatch work

break Dispatch already claimed
    PS --> API : Existing payment result
    API --> User : Payment reference and status
end

PS -> Integration : Resolve adapter and submitPayment(reference, principal)
Integration ->> Biller : Submit financial payment once

Integration --> PS : Dispatch evidence or uncertainty

break Dispatch cannot be confirmed
    PS -> DB : Record unresolved dispatch; retain hold
    API --> User : Payment requires further processing
end

group Atomic dispatch-state update
    PS -> Domain : markSent()
    PS -> DB : Commit SentToBiller and dispatch history
end

note over PS,Biller
    Submit principal only, using a stable reference.
    No network calls inside financial transactions.
    Buffer early outcomes until SentToBiller commits.
    Dispatch recovery remains unresolved.
end note

== 4. Initial and Subsequent Payment Outcomes ==

' Each iteration represents an actual outcome interaction.
' Callbacks, retries and reconciliation can occur independently
' after the original confirmation request has returned.

loop Initial response or later outcome interaction

    alt Initial biller response or timeout
        Integration --> PS : Confirmed, Refused, Accepted\nor Indeterminate after 10 seconds

    else Asynchronous TopUpNet callback
        Biller ->> API : Callback(reference, eventId, outcome)
        API -> PS : Process callback
        PS -> Integration : Authenticate and normalize callback
        PS -> DB : Atomically correlate, deduplicate,\nrecord callback and valid outcome work
        API --> Biller : Appropriate callback acknowledgment

        note over PS,DB
            Invalid or unmatched callbacks are recorded.
            Duplicate callbacks are ignored and logged.
            Only new valid outcomes reach finalization.
        end note

    else Scheduled status query while Unknown
        Work ->> PS : Execute next uniquely claimed retry
        PS -> Integration : queryStatus(originalReference)
        Integration -> Biller : Query original payment status
        Biller --> Integration : Status or inconclusive response
        Integration --> PS : Normalized BillerOutcome

    else Authoritative reconciliation outcome
        Work ->> PS : Committed reconciliation evidence
    end

    opt New valid outcome requiring processing

        group Shared atomic outcome finalization

            PS -> DB : BEGIN; lock payment and outcome record

            alt Dispatch state not yet committed
                PS -> DB : Defer durable outcome; COMMIT

            else Duplicate, stale or already-resolved outcome
                PS -> DB : Log ignored/conflicting outcome; COMMIT

            else Definitive success from SentToBiller or Unknown

                PS -> DB : Lock active hold and affected wallets
                PS -> Domain : Capture hold; credit applicable commission;\ncomplete(outcome)

                PS -> DB : Save capture and commission ledger entries,\nPaymentFinancialRecord, Completed history,\naudit and durable PaymentCompleted event; COMMIT

                note over Domain,DB
                    Capture: available unchanged, held -total.
                    Gross fee income = service fee.
                    Agent commission = configured rate (default 40%).
                    Capture and commission credit occur once.
                end note

            else Definitive refusal from SentToBiller or Unknown

                PS -> Domain : fail(outcome)
                PS -> DB : Save Failed, normalized refusal reason,\nhistory, audit, PaymentFailed event\nand durable hold-release work; COMMIT

            else Initial live-request timeout while SentToBiller

                PS -> Domain : markUnknown()
                PS -> DB : Save Unknown and history;\nschedule status queries; COMMIT

            else TopUpNet initial acceptance

                PS -> DB : Record acceptance; retain current state; COMMIT

            else Inconclusive status query while Unknown

                PS -> DB : Record retry result; schedule next query\nor mark retry budget exhausted; COMMIT

            end

        end

        note over PS,DB
            Callback, retry and reconciliation outcomes
            share payment locking and transition guards.
            Failed transactions roll back atomically.
            No duplicate financial effects.
        end note

    end

    opt Original confirmation response is still outstanding
        PS --> API : Current committed status, reference and reason
        API --> User : Payment result or processing status
    end

end

note over Integration,Work
    TopUpNet acceptance remains SentToBiller.
    Final-callback deadline is unresolved.

    Unknown retains all held funds.
    Query after 1, 5 and 15 minutes; maximum 3 attempts.
    If unresolved, await reconciliation.

    Never resubmit payment when querying status.
    Never automatically refund Unknown.
end note

== 5. Independent Post-Commit Processing ==

par Automatic failed-payment refund

    opt Committed Failed payment requires hold release
        Work ->> PS : Process durable hold-release work

        ref over PS,Domain,DB
            Automatic Failed-Payment Refund
            04-refund-sequence.puml
            Failed -> Refunded after atomic hold release
        end ref
    end

else Payment outcome notifications

    Work ->> Notify : Publish committed PaymentCompleted\nor PaymentFailed event
    Notify -> DB : Deduplicate notifications and retain rendered templates

    loop Each required channel independently
        Notify -> Notify : Deliver through NotificationGateway\nInitial attempt + up to 3 retries
        Notify -> DB : Record Delivered or Undelivered
    end

end

note over Work,Notify
    Mandatory SMS and push; email supported.
    Failure messages contain a clear refusal reason.
    Do not claim refund before hold release commits.
    Notification failure never reverses payment.
end note

' ==================== Financial and Lifecycle Rules ====================
'
' Payment delegates transitions to its current PaymentState.
' Official transitions covered:
' Initiated -> FundsHeld / Rejected
' FundsHeld -> SentToBiller
' SentToBiller -> Completed / Failed / Unknown
' Unknown -> Completed / Failed
' Failed -> Refunded (referenced refund interaction)
'
' Final states: Completed, Rejected, Refunded.
' Accepted is a biller outcome, not a payment state.
' FR-27 completed-payment refund requests are excluded.
'
' Financial movements, state history, audit and applicable
' durable events commit atomically. Ledger entries are immutable.
' Completion uses the existing hold and commission snapshot.
' One PaymentFinancialRecord per Completed payment.
' Consistent lock ordering and uniqueness constraints apply.
' Outcome work is marked processed in the relevant transaction.
' Reconciliation flags conflicting final states, never overwrites them.
'
' Provisional/unresolved:
' Agent funding wallet and authorization; quote validity/reuse;
' limit amount basis, daily reset and velocity counting;
' rounding and promotion overlap; idempotency retention/replay;
' dispatch crash recovery; callback identity/authentication;
' absolute versus successive retry intervals; settlement authority;
' email triggers and notification retry timing.
'
' ==================== FR Traceability ====================
'
' FR-3, FR-5:    Ledger-derived balances and immutable movements.
' FR-7, FR-8:    Service validation, inquiry and fee review.
' FR-9, FR-10:   Confirmation, payment processing and idempotency.
' FR-11, FR-12:  Official lifecycle, reservation and refund.
' FR-13, FR-14:  Timeout, status queries and async callbacks.
' FR-15, FR-16:  Biller adapters, fee strategies and promotions.
' FR-17:        Commission calculation and successful credit.
' FR-18, FR-19:  Payment limits and velocity checks.
' FR-20:        Payment history and outcome reasons.
' FR-22, FR-23:  Outcome notifications and delivery retries.
' FR-25, FR-26:  Atomic auditing and reconciliation.
'
' FR-17, FR-19, FR-23 and FR-26 retain Should priority.
' Other traced requirements retain Must priority.
'
' Review: Static UML and lifecycle review only.
' Rendered dimensions and executable behavior are unverified.

@enduml
~~~~

</details>

## 12. Design pay-a-bill sequence ordering correction

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Moved authentication and authorization before protected application calls, guarded dispatch so only a newly committed reservation proceeds, and modeled outcome finalization, callbacks, refunds and notifications as independent parallel executions.
- **Verdict** Accepted at source-review level. The two remaining issues from [Entry 11](#11-design-pay-a-bill-sequence-simplification) were addressed while preserving 12 participants, financial safeguards and the refund interaction reference. Final rendered dimensions and executable concurrency behavior remain unverified.
- **Associated files** `docs/design/03-pay-bill-sequence.puml`.
- **Correction of** [Entry 11](#11-design-pay-a-bill-sequence-simplification).

<details>
<summary>Actual prompt</summary>

~~~~text
I have reviewed your simplified PayLink pay-a-bill sequence diagram.

The revised version is significantly better and preserves the required financial and lifecycle behavior. However, two remaining issues need correction before final acceptance.

**Issue 1 — Authentication ordering**

Complete authentication and authorization validation before invoking PaymentService.inquireBill().

Unauthorized requests must terminate without accessing protected payment functionality.

Ensure payment confirmation also validates the authenticated initiating actor before processing.

**Issue 2 — Asynchronous interaction ordering**

The independent post-commit refund and notification processing currently appears after the entire initial and subsequent outcome-processing loop.

This could imply that refunds and notifications must wait until all callback, retry and reconciliation interactions finish.

Correct the UML interaction structure so that:

- Automatic hold release is triggered independently after a confirmed Failed outcome commits.
- NotificationService receives committed PaymentCompleted or PaymentFailed events independently.
- Neither process waits for unrelated future callbacks, status queries or reconciliation.
- The original confirmation request receives its committed result or processing status without waiting for subsequent asynchronous interactions.
- Duplicate, rejected and unauthorized requests terminate without falling through into payment submission.

**Constraints**

- Preserve the existing simplified structure.
- Do not significantly increase the diagram's rendered dimensions.
- Maintain a maximum of 12 participants.
- Preserve all financial safeguards, requirements traceability and official payment transitions.
- Preserve the reference to 04-refund-sequence.puml.
- Maintain consistency with the accepted use-case, domain class and payment state diagrams.
- Keep unresolved decisions explicitly provisional.
- Do not introduce additional states or business requirements.
- Do not regenerate the original excessively detailed sequence diagram.

Return only the complete corrected PlantUML source, beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/03-pay-bill-sequence.puml

Do not claim successful rendering unless it has actually been verified.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/03-pay-bill-sequence.puml
' Diagram: UML Sequence Diagram - Pay a Bill
' Baseline: Design Foundation Revision 2 and accepted diagrams
' Sources: Official Student Brief Sections 2.2, 2.4-2.7
' UML guidance: Labs 1, 2 and 5

title PayLink - Pay a Bill

skinparam shadowing false
skinparam defaultFontSize 12

hide footbox
autonumber

actor "Customer or\nAuthorized Agent" as User
boundary "PaymentController" as API
control "PaymentService" as PS
participant "Biller Catalog" as Catalog
participant "Fees and\nCommissions" as Fees
participant "Fraud Checks" as Fraud
participant "Payment / Wallet\nDomain Objects" as Domain
participant "Biller Integration\nFactory + Gateway" as Integration
participant "External Biller" as Biller
database "PostgreSQL\nPersistence" as DB
control "Durable Work /\nRetry Scheduler" as Work
control "NotificationService" as Notify

' Combined lifelines simplify presentation without merging
' the responsibilities of the underlying classes.

== 1. Bill Inquiry and Fee Review ==

User -> API : Select biller and submit required inputs
API -> API : Authenticate and authorize requester

break Authentication or authorization fails
    API --> User : Access denied
end

API -> PS : inquireBill(customer, service, inputs)
PS -> Catalog : Validate active service and required inputs

break Invalid service or supplied inputs
    PS --> API : Validation error
    API --> User : Display clear error
end

PS -> Integration : Resolve adapter and inquire(service, inputs)
Integration -> Biller : Request bill details
Biller --> Integration : Inquiry response
Integration --> PS : BillDetails or normalized error

break Inquiry fails
    PS --> API : Inquiry error
    API --> User : Display clear error
end

PS -> Fees : Calculate fee using FeeStrategy and promotion
Fees --> PS : Applicable service fee

PS -> DB : Save BillInquiry(principal, fee, total)
PS --> API : Customer payment quote
API --> User : Display principal, fee and total

note over User,PS
    Explicit confirmation is required.
    No funds are held during inquiry.
    TopUpNet quote contract remains provisional.
end note

== 2. Confirmation and Idempotency ==

User -> API : Confirm payment(inquiryId, idempotencyKey)
API -> API : Authenticate initiating actor;\nvalidate authorization and required key

break Authentication, authorization or key validation fails
    API --> User : Reject confirmation
end

API -> PS : initiatePayment(inquiryId, authorized request)
PS -> PS : Construct PaymentRequestIdentity and fingerprint

group Atomic validation and reservation transaction

    PS -> DB : BEGIN; serialize actor/key access\nCheck existing request identity

    alt Existing idempotency key

        PS -> DB : Compare fingerprint; close transaction

        alt Same fingerprint
            PS --> API : Existing result or processing status
        else Different fingerprint
            PS --> API : Idempotency conflict
        end

        API --> User : Return result without new charge

    else New idempotency key

        PS -> DB : Lock inquiry; validate ownership,\nconfirmed amounts and quote validity

        alt Invalid quote or unauthorized payment

            PS -> DB : ROLLBACK
            PS --> API : Invalid confirmation
            API --> User : Reject confirmation

        else Valid authorized confirmation

            PS -> Fees : Calculate applicable agent commission
            PS -> DB : Create Initiated payment and initial history once

            PS -> DB : Lock applicable accounts and paying wallet\nLoad ledger balances and payment usage

            PS -> Fraud : Evaluate account, service, payment limits\nand velocity-rule chain

            PS -> Domain : Check available funds against total amount

            note over Fraud,Domain
                Basic daily limit: 5,000 EGP.
                Verified daily limit: 30,000 EGP.
                Single payment: 5 to 10,000 EGP.
                More than 5 payments in 60 seconds:
                block account for 10 minutes.
            end note

            alt Checks fail or funds are insufficient

                PS -> Domain : reject(reason)
                PS -> DB : Save Rejected, history and any required\naccount block/audit; COMMIT

                PS --> API : Rejected with clear reason
                API --> User : Payment rejected

            else Checks pass and sufficient funds exist

                PS -> Domain : Reserve total; transition to FundsHeld

                PS -> DB : Save one FundHold, ledger, history,\naudit and durable dispatch work; COMMIT

            end

        end

    end

end

note over Domain,DB
    Total = principal + service fee.
    Hold: available -total, held +total.

    Row locking prevents overspending
    and concurrent daily-limit violations.
end note

' Only the request that successfully creates and commits
' a new reservation proceeds to dispatch.
' Duplicate, conflicting, unauthorized and rejected requests
' cannot enter the following interaction.

opt New reservation committed by this request

    == 3. Dispatch and Independent Outcome Processing ==

    par Original confirmation request and biller submission

        PS -> DB : Atomically claim committed dispatch work

        alt Dispatch successfully claimed

            PS -> Integration : Resolve adapter and submitPayment(reference, principal)
            Integration ->> Biller : Submit financial payment once

            Integration --> PS : Dispatch evidence or uncertainty

            alt Request dispatch confirmed

                PS -> Domain : markSent()
                PS -> DB : Atomically commit SentToBiller\nand dispatch history

                note over PS,Biller
                    Submit principal only using a stable reference.
                    No network calls inside financial transactions.
                    Buffer early outcomes until SentToBiller commits.
                end note

                Integration --> PS : Confirmed, Refused, Accepted\nor Indeterminate after 10 seconds

                PS -> PS : processBillerOutcome(initialOutcome)

                ' The shared finalization interaction below
                ' processes this outcome and returns its committed
                ' result directly to the original requester.

            else Dispatch cannot be confirmed

                PS -> DB : Record unresolved dispatch; retain hold
                PS --> API : Unresolved payment reference
                API --> User : Payment requires further processing

            end

        else Dispatch already claimed

            PS --> API : Existing payment result
            API --> User : Payment reference and status

        end

    else Independent callbacks, status queries and reconciliation

        loop When a subsequent outcome interaction occurs

            alt Asynchronous TopUpNet callback

                Biller ->> API : Callback(reference, eventId, outcome)
                API -> PS : Process callback
                PS -> Integration : Authenticate and normalize callback

                PS -> DB : Atomically correlate, deduplicate,\nrecord callback and valid outcome work

                API --> Biller : Appropriate callback acknowledgment

                note over PS,DB
                    Invalid or unmatched callbacks are recorded.
                    Duplicates are ignored and logged.
                    Only new valid outcomes reach finalization.
                end note

            else Scheduled status query while Unknown

                Work ->> PS : Execute next uniquely claimed retry
                PS -> Integration : queryStatus(originalReference)
                Integration -> Biller : Query original payment status
                Biller --> Integration : Status or inconclusive response
                Integration --> PS : Normalized BillerOutcome

            else Authoritative reconciliation outcome

                Work ->> PS : Committed reconciliation evidence

            end

            opt New valid outcome available
                PS -> PS : processBillerOutcome(outcome)
            end

        end

    else Shared outcome-finalization interaction

        loop Each initial or subsequent valid outcome independently

            group Atomic outcome finalization

                PS -> DB : BEGIN; lock payment and outcome record

                alt Dispatch state not yet committed

                    PS -> DB : Defer durable outcome; COMMIT

                else Duplicate, stale or already-resolved outcome

                    PS -> DB : Log ignored/conflicting outcome; COMMIT

                else Definitive success from SentToBiller or Unknown

                    PS -> DB : Lock active hold and affected wallets

                    PS -> Domain : Capture hold; credit applicable commission;\ncomplete(outcome)

                    PS -> DB : Save capture and commission ledger entries,\nPaymentFinancialRecord, Completed history,\naudit and durable PaymentCompleted event; COMMIT

                else Definitive refusal from SentToBiller or Unknown

                    PS -> Domain : fail(outcome)

                    PS -> DB : Save Failed, normalized refusal reason,\nhistory, audit, PaymentFailed event\nand durable hold-release work; COMMIT

                else Initial live-request timeout while SentToBiller

                    PS -> Domain : markUnknown()

                    PS -> DB : Save Unknown and history;\nschedule status queries; COMMIT

                else TopUpNet initial acceptance

                    PS -> DB : Record acceptance; retain current state; COMMIT

                else Inconclusive status query while Unknown

                    PS -> DB : Record retry result; schedule next query\nor mark retry budget exhausted; COMMIT

                end

            end

            note over Domain,DB
                Capture: available unchanged, held -total.
                Gross fee income = service fee.
                Agent commission = configured rate (default 40%).

                Payment locking, transition guards and unique
                financial operations prevent duplicate effects.
                Failed transactions roll back atomically.
            end note

            opt Committed result belongs to outstanding confirmation request

                PS --> API : Committed status, reference and reason
                API --> User : Payment result or processing status

                ' The original request ends here.
                ' It does not wait for subsequent outcomes,
                ' automatic refunds or notification delivery.

            end

        end

    else Independent automatic failed-payment refunds

        loop Whenever committed Failed hold-release work becomes available

            Work ->> PS : Process committed hold-release work

            ref over PS,Domain,DB
                Automatic Failed-Payment Refund
                04-refund-sequence.puml
                Failed -> Refunded after atomic hold release
            end ref

        end

    else Independent payment outcome notifications

        loop Whenever a committed outcome event becomes available

            Work ->> Notify : Publish PaymentCompleted or PaymentFailed
            Notify -> DB : Deduplicate notifications and retain rendered templates

            loop Each required channel independently
                Notify -> Notify : Deliver through NotificationGateway\nInitial attempt + up to 3 retries
                Notify -> DB : Record Delivered or Undelivered
            end

        end

    end

end

note over Integration,Work
    TopUpNet acceptance remains SentToBiller.
    Final-callback deadline remains unresolved.

    Unknown retains all held funds.
    Query after 1, 5 and 15 minutes; maximum 3 attempts.
    If unresolved, await reconciliation.

    Never resubmit payment when querying status.
    Never automatically refund Unknown.
end note

note over Work,Notify
    Refund and notification workers consume committed work
    independently of future callbacks and status queries.

    Mandatory SMS and push; email supported.
    Failure messages contain a clear refusal reason.
    Do not claim refund before hold release commits.
    Notification failure never reverses payment.
end note

' ==================== Financial and Lifecycle Rules ====================
'
' Payment delegates transitions to its current PaymentState.
' Official transitions:
' Initiated -> FundsHeld / Rejected
' FundsHeld -> SentToBiller
' SentToBiller -> Completed / Failed / Unknown
' Unknown -> Completed / Failed
' Failed -> Refunded (referenced refund interaction)
'
' Final states: Completed, Rejected, Refunded.
' Accepted is a biller outcome, not a payment state.
' FR-27 completed-payment refund requests are excluded.
'
' Financial movements use exact-decimal Money and immutable ledger entries.
' Financial movements, state history, audits and durable events commit atomically.
' Completion uses the existing hold and preserved commission snapshot.
' One PaymentFinancialRecord per Completed payment.
' Consistent lock ordering and uniqueness constraints apply.
' Outcome work and callback processing results are updated atomically.
' Reconciliation flags conflicting final states rather than overwriting them.
'
' The par operands represent independent application executions.
' Shared finalization runs per outcome, not after all outcomes arrive.
' Initial outcome handling does not require a background worker round trip.
' Durable refund work and notification events become eligible immediately
' after their corresponding outcome transaction commits.
' Refund failure leaves Payment in Failed until release succeeds.
' No support or customer approval is required for failed-payment refunds.
'
' ==================== Unresolved Decisions ====================
'
' Agent funding wallet and authorization; quote validity/reuse;
' limit amount basis, daily reset and velocity counting;
' rounding and promotion overlap; idempotency retention/replay;
' dispatch crash recovery and definitive inability to dispatch;
' callback identity/authentication and final-callback deadline;
' absolute versus successive retry intervals; settlement authority;
' email triggers and notification retry timing.
'
' No additional transition is assumed for unresolved dispatch.
' Never blindly resubmit a financially ambiguous request.
'
' ==================== FR Traceability ====================
'
' FR-3, FR-5:    Ledger-derived balances and immutable movements.
' FR-7, FR-8:    Service validation, inquiry and fee review.
' FR-9, FR-10:   Confirmation, payment processing and idempotency.
' FR-11, FR-12:  Official lifecycle, reservation and refund.
' FR-13, FR-14:  Timeout, status queries and async callbacks.
' FR-15, FR-16:  Biller adapters, fee strategies and promotions.
' FR-17:        Commission calculation and successful credit.
' FR-18, FR-19:  Payment limits and velocity checks.
' FR-20:        Payment history and outcome reasons.
' FR-22, FR-23:  Outcome notifications and delivery retries.
' FR-25, FR-26:  Atomic auditing and reconciliation.
'
' FR-17, FR-19, FR-23 and FR-26 retain Should priority.
' Other traced requirements retain Must priority.
'
' Review: Static UML, authorization, concurrency and lifecycle review.
' Participants: 12.
' Rendering and executable testing have not been performed.

@enduml
~~~~

</details>

## 13. Design failed-payment refund sequence

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated the five-participant automatic hold-release interaction: claim durable work, lock payment/hold/wallet, validate Failed and active hold, restore original wallet funds, append immutable ledger/audit/history, transition to Refunded and commit atomically. Included duplicate handling, rollback, safe retry and independent notifications.
- **Verdict** Accepted at source-review level. Preserves confirmed-failure-only release, no support approval, no duplicate PaymentFailed event, and no completed-payment refund execution. Uncertain commit results require re-reading persisted state before retrying.
- **Associated files** `docs/design/04-refund-sequence.puml`.
- **Response source** [Committed design source on GitHub](https://github.com/Ossawy/PayLink_SW_ARCH_Project/blob/Design/docs/design/04-refund-sequence.puml) (blob `638b9a64357330915504d9e5e900a86328e5390e`). Full repository copy recovered; no correction cycle was recorded for this diagram. Exact equality to the original chat response could not be independently checked.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

You are a software architect assisting with the PayLink Phase 1 Design Pack.

I have reviewed and accepted the corrected pay-a-bill sequence diagram at the source-code level.

We will now generate the fifth required diagram: the automatic failed-payment refund sequence diagram.

Follow the UML principles from Lab 1, structured prompting methodology from Lab 2 and augmented design methodology from Lab 5.

**2. Task**

Generate a complete UML sequence diagram using PlantUML representing the automatic release of held wallet funds after a definitive payment failure.

This diagram must implement the referenced interaction named "Automatic Failed-Payment Refund" in the accepted pay-a-bill sequence diagram.

**3. Input**

Use the existing documents and accepted diagrams:

- Official PayLink student brief.
- requirements.md.
- Team alignment document.
- Design Foundation Revision 2.
- 01-use-case.puml.
- 02-domain-class.puml.
- 03-pay-bill-sequence.puml.
- 05-payment-state.puml.
- Labs 1, 2 and 5.

Relevant requirements:

- FR-5: Immutable wallet ledger.
- FR-10: Idempotency.
- FR-11: Official payment lifecycle.
- FR-12: Automatic release of held funds after confirmed failure.
- FR-13: Unknown payment handling.
- FR-14: Duplicate callback protection.
- FR-20: Complete payment history.
- FR-22: Payment failure notifications.
- FR-23: Notification retries.
- FR-25: Financial auditing.

Consider the following participants:

- Durable Work / Retry Scheduler.
- PaymentService.
- Payment / PaymentState.
- Wallet / FundHold.
- PostgreSQL Persistence.
- NotificationService, only if required to clarify independent notification behavior.

**4. Constraints**

**A. Refund trigger**

- Begin with committed durable hold-release work for a payment already in Failed.
- Do not repeat the complete bill inquiry or payment submission process.
- The failure must have been definitively established.
- Preserve the normalized customer-facing failure reason.
- Do not require customer, administrator or support approval.
- Do not introduce FR-27 completed-payment refund-request functionality.

**B. Validation and idempotency**

- Atomically claim the existing hold-release work.
- Start a PostgreSQL transaction.
- Lock the payment, hold and paying wallet using the established consistent locking policy.
- Verify that the payment is Failed and has an active hold.
- If the payment is already Refunded, finish duplicate processing without another financial movement.
- If the payment is Unknown, Completed, Rejected or otherwise ineligible, do not release funds.
- If the payment and hold records are inconsistent, retain the evidence and flag the inconsistency for investigation.
- Prevent concurrent workers from releasing the same hold more than once.

**C. Financial operations**

- Release the original held amount, including the service fee.
- Return the funds to the original paying wallet.
- Decrease held balance by the total held amount.
- Increase available balance by the same amount.
- Create exactly one immutable HoldRelease ledger entry.
- Mark FundHold as Released.
- Do not overwrite independently stored wallet balances.
- Do not credit an agent commission.
- Do not recognize platform fee income.
- Do not create a PaymentFinancialRecord for the failed payment.
- Record the corresponding financial audit information.

**D. Payment lifecycle**

- Validate the official Failed-to-Refunded transition using PaymentState.
- Record the Refunded state and PaymentStateChange history.
- Commit the hold release, ledger entry, audit record, payment transition and successful work-processing result atomically.
- If any required operation fails, roll back the transaction.
- Following rollback, the payment remains Failed and the hold remains active.
- Retain durable work for safe retry.
- Never report Refunded before the release transaction successfully commits.
- Refunded is a final payment state.
- Do not introduce additional payment states or transitions.

**E. Notification behavior**

- The PaymentFailed event has already been persisted by the pay-a-bill outcome-finalization interaction.
- Do not generate a duplicate PaymentFailed event or duplicate failure notifications.
- SMS and push failure notifications are handled independently through NotificationService.
- Failure messages must include a clear customer-facing reason.
- Do not claim funds have been returned before the release commits.
- Any additional refund-confirmation notification remains provisional.
- Notification failure must never roll back the refund transaction.

**F. UML and readability**

- Use valid PlantUML sequence diagram syntax.
- Use meaningful participants consistent with the accepted class and sequence diagrams.
- Use alt, else, opt and group fragments where appropriate.
- Clearly distinguish successful release, duplicate work, invalid payment state and transaction failure.
- Show transaction boundaries.
- Do not perform external network operations inside the financial transaction.
- Keep the diagram focused on the refund interaction.
- Use no more than 7 participants.
- Aim for fewer than 40 message arrows and approximately 100–180 source lines.
- Keep notes and requirement traceability concise.
- Avoid the browser rendering-size problem encountered with the original pay-a-bill sequence diagram.
- Do not modify previously accepted diagrams or repository files.

**5. Expected Output**

Return only one complete PlantUML sequence diagram source, beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/04-refund-sequence.puml

Before returning the source, verify:

1. Correct chronological message ordering.
2. Correct transaction and locking boundaries.
3. Exactly one release of the original hold.
4. Correct ledger movements.
5. Correct Failed-to-Refunded transition.
6. Safe rollback and retry behavior.
7. Duplicate processing protection.
8. Independent notification handling.
9. Consistency with the accepted domain class, payment state and pay-a-bill sequence diagrams.
10. Readability and valid PlantUML syntax.

Do not claim successful rendering or executable testing unless it has actually been verified.

Do not generate the ER diagram or backend implementation code at this stage.
~~~~

</details>

<details>
<summary>Complete diagram response — committed repository copy</summary>

Full committed source, recovered from the GitHub Design branch; preserved without edits. The original chat response was not independently available for a byte-for-byte comparison.

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/04-refund-sequence.puml
' Diagram: Automatic Failed-Payment Refund
' Baseline: Design Foundation Revision 2 and accepted diagrams
' Sources: Official Student Brief Sections 2.5-2.7,
' requirements.md and Labs 1, 2 and 5.
'
' Referenced by 03-pay-bill-sequence.puml.
' This interaction excludes provisional FR-27 refund requests.

title PayLink - Automatic Failed-Payment Refund

skinparam shadowing false
skinparam defaultFontSize 12

hide footbox
autonumber

control "Durable Work /\nRetry Scheduler" as Work
control "PaymentService" as PS
participant "Payment /\nPaymentState" as Payment
participant "Wallet /\nFundHold" as Wallet
database "PostgreSQL\nPersistence" as DB

' ==================== 1. Refund Trigger ====================

== Committed Failed Payment ==

note over Work,DB
    Definitive payment failure has already been recorded.

    Failed state, normalized failure reason,
    PaymentFailed event and durable hold-release
    work have been committed.

    No customer or support approval is required.
end note

Work -> DB : Atomically claim committed hold-release work
DB --> Work : Claim result

break Work already claimed or successfully processed
    note over Work,DB
        Do not start another financial operation.
        Unfinished work remains recoverable.
    end note
end

Work -> PS : refundFailedPayment(paymentId)

' ==================== 2. Validation and Locking ====================

== Validate Refund Eligibility ==

group Atomic hold-release transaction

    PS -> DB : BEGIN transaction

    PS -> DB : Lock payment, hold and paying wallet\nusing consistent locking order

    DB --> PS : Current state, hold, ledger and work records

    PS -> Payment : Validate payment state
    PS -> Wallet : Validate hold status, amount and ownership

    alt Already Refunded with consistent release records

        PS -> DB : Mark duplicate work processed; COMMIT
        PS --> Work : Already refunded; no financial change

    else Payment, hold or ledger records are inconsistent

        PS -> DB : Preserve evidence and flag inconsistency\nfor investigation; COMMIT

        PS --> Work : Investigation required

    else Payment is not Failed

        PS -> DB : Record ineligible work result; COMMIT
        PS --> Work : Refund not permitted

        note over Payment,Wallet
            Unknown retains held funds.
            Completed and Rejected cannot be refunded.
            No unauthorized state transition occurs.
        end note

    else Failed payment with valid active hold

        ' ==================== 3. Financial Release ====================

        PS -> Payment : Validate Failed-to-Refunded transition

        PS -> Wallet : releaseFunds(originalHold)
        Wallet -> Wallet : Validate and mark FundHold Released

        PS -> DB : Stage hold update and immutable HoldRelease entry\nAvailable delta = +heldAmount\nHeld delta = -heldAmount

        note over Wallet,DB
            Release the original total held amount,
            including the service fee.

            Return funds to the original paying wallet.

            Balances derive from ledger entries.
            No direct balance overwrite.
        end note

        PS -> Payment : refund()
        Payment -> Payment : Delegate transition to PaymentState\nFailed -> Refunded

        PS -> DB : Stage Refunded state and PaymentStateChange\nPreserve original failure reason

        PS -> DB : Stage financial audit and successful work result

        ' ==================== 4. Commit or Rollback ====================

        alt All required operations and commit succeed

            PS -> DB : COMMIT release transaction
            DB --> PS : Release committed successfully

            PS --> Work : Refunded

            note over Payment,DB
                Exactly one HoldRelease ledger entry.
                FundHold is Released.
                Payment is Refunded (final state).

                Release, history, audit and work completion
                are committed atomically.
            end note

        else Required operation fails or transaction aborts

            PS -> DB : ROLLBACK transaction

            PS -> DB : Retain durable work for safe retry\nin a separate transaction

            PS --> Work : Refund incomplete; retry required

            note over Payment,Wallet
                Payment remains Failed.
                FundHold remains Active.

                No committed balance movement.
                Discard uncommitted domain changes.
                Never report Refunded before commit.
            end note

        end

    end

end

' ==================== 5. Independent Notifications ====================

note over Work,DB
    NotificationService independently consumes the
    previously committed PaymentFailed event.

    SMS and push include the clear failure reason.
    Failed deliveries receive three retries.

    No duplicate PaymentFailed event is generated.
    Do not claim funds were returned before commit.

    Additional refund confirmation remains provisional.
    Notification failure never reverses the refund.
end note

' ==================== Financial Safety ====================
'
' Payment-row locking and unique financial operation keys
' prevent concurrent workers from releasing the same hold twice.
'
' HoldRelease uses the original immutable held amount.
' Available and held balances must remain non-negative.
' All monetary calculations use exact-decimal Money values.
'
' No agent commission credit.
' No platform fee income recognition.
' No PaymentFinancialRecord for a failed payment.
'
' No external network operations inside the transaction.
' Failed transactions discard all staged financial changes.
' If the commit result is uncertain, re-read persisted state
' before retrying; do not assume rollback or repeat the credit.
' Recoverable work claims must be safely reclaimable.
' Work retry timing remains an unresolved technical decision.
'
' Only Failed -> Refunded is permitted in this interaction.
' Duplicate processing does not create a state transition.
' Unknown -> Refunded and Completed -> Refunded are forbidden.

' ==================== Requirement Traceability ====================
'
' FR-5  [Must]   Immutable HoldRelease ledger entry.
' FR-10 [Must]   Idempotent financial operations.
' FR-11 [Must]   Official Failed -> Refunded transition.
' FR-12 [Must]   Automatic release of held funds.
' FR-13 [Must]   Unknown payments retain held funds.
' FR-14 [Must]   Duplicate callbacks cannot repeat release.
' FR-20 [Must]   Preserve failure reason and payment history.
' FR-22 [Must]   Independent SMS and push failure notifications.
' FR-23 [Should] Three notification retries, then Undelivered.
' FR-25 [Must]   Atomic financial audit recording.
'
' Review: Static UML, lifecycle and financial consistency review.
' Participants: 5.
' Rendering and executable testing have not been performed.

@enduml
~~~~

</details>

## 14. Design database ER diagram

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Generated a PostgreSQL crow’s-foot ER diagram containing 24 tables (22 core candidates and two proposed tables), exact-decimal money, immutable ledger accounting, primary/foreign keys, uniqueness, lifecycle history and FR traceability.
- **Verdict** Fixed in [Entry 15](#15-design-database-er-diagram-correction). Four remaining issues: outbox classification inconsistent with durable-work dependency; insufficient claim/recovery detail for retries; core audit foreign key to provisional FR-27; and unclear simulated notification destinations.
- **Associated files** `docs/design/06-database-er.puml`.

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

You are a software architect and PostgreSQL database designer assisting with the PayLink Phase 1 Design Pack.

The use-case diagram, domain class diagram, payment state diagram, pay-a-bill sequence diagram and failed-payment refund sequence diagram have been accepted at the source-review level.

We will now generate the sixth and final required diagram: the database Entity-Relationship diagram.

Follow the structured prompting methodology from Lab 2 and augmented design methodology from Lab 5.

**2. Task**

Generate a complete, readable PostgreSQL database ER diagram using PlantUML with Information Engineering (crow's foot) notation.

The ER diagram must represent the relational database structure necessary to support PayLink's functional requirements, financial invariants, payment lifecycle and accepted design artifacts.

**3. Input**

Use the existing documents and accepted diagrams:

- Official PayLink student brief.
- requirements.md, including FR-1 through FR-28.
- Team alignment document.
- Design Foundation Revision 2.
- 01-use-case.puml.
- 02-domain-class.puml.
- 03-pay-bill-sequence.puml.
- 04-refund-sequence.puml.
- 05-payment-state.puml.
- Labs 1, 2 and 5.

Use the following candidate relational schema as the starting point.

Accounts and Wallet:

- users
- wallets
- ledger_entries
- wallet_topups
- fund_holds

Biller Catalog:

- service_categories
- billers
- biller_services

Payment Processing:

- bill_inquiries
- payments
- payment_state_history
- payment_retries

Biller Integration:

- biller_callbacks

Fees and Commissions:

- fee_rules
- promotions
- payment_financial_records

Fraud Checks:

- limit_rules

Notifications:

- notifications

Reconciliation:

- settlement_records
- reconciliation_reports
- reconciliation_results

Shared Infrastructure:

- audit_logs

Additional proposed tables:

- outbox_events, supporting durable dispatch, outcome processing, refund work and asynchronous notification events.
- refund_requests, representing provisional FR-27 request submission and review only.

The starting schema therefore contains 22 core candidate tables and two proposed additional tables.

Do not blindly create additional tables unless a functional requirement or accepted design responsibility justifies them.

**4. Constraints**

**A. Database modeling and notation**

- Use valid PlantUML ER diagram syntax and crow's foot notation.
- Use PostgreSQL-compatible data types.
- Clearly identify primary keys, foreign keys, unique constraints and nullable attributes.
- Show correct relationship cardinalities and optionality.
- Use meaningful snake_case table and column names.
- Group tables according to their responsible business modules.
- Represent the eight business modules and shared infrastructure consistently.
- Distinguish provisional tables from core tables.
- Do not include application methods, controllers, interfaces, adapters or design pattern classes as database entities.
- Not every UML domain class requires a database table.

**B. Accounts and wallet accounting**

- Each wallet belongs to exactly one user.
- Enforce uniqueness of wallet owner_id.
- Customers and agents each have one wallet under the proposed account model; staff-only accounts have none.
- Preserve separate manual and temporary account-blocking information.
- Wallet balances must be derived from immutable ledger entries.
- Do not introduce independently editable available_balance or held_balance columns as the authoritative source of funds.
- Ledger entries must contain available_delta, held_delta, movement_type, operation_key and appropriate transaction references.
- Use signed exact-decimal values for ledger deltas.
- Enforce unique financial operation keys.
- Represent wallet top-ups through simulated card and agent cash methods.
- Preserve the authorized confirming agent relationship for agent cash deposits.
- A ledger entry must reference the appropriate payment or wallet top-up.
- Document the corresponding source-reference constraints.
- Each qualifying payment has exactly one historical fund hold.
- Enforce a unique payment_id in fund_holds.
- Preserve Active, Captured and Released hold statuses.
- A hold may be captured or released once, never both.

**C. Payment model**

The payments table must preserve:

- Internal identifier and unique public payment reference.
- Customer reference.
- Initiating actor reference.
- Paying wallet reference.
- Optional participating agent reference.
- Confirmed inquiry reference.
- Selected biller service reference.
- Bill principal.
- Service fee.
- Total amount.
- Calculated commission snapshot.
- Applied pricing rule and version.
- Optional promotion reference.
- Commission policy version where applicable.
- Payment status.
- External biller reference where available.
- Normalized failure reason and customer-facing failure message.
- Idempotency key and request fingerprint.
- Creation and completion timestamps.

Enforce uniqueness of the initiating actor and idempotency key combination.

The same key with a different fingerprint must be rejected as a conflict.

Preserve the distinction between the customer, initiating actor, paying wallet and optional agent.

Do not silently resolve the agent-assisted wallet funding policy.

BillInquiry must retain the supplied account inputs, normalized bill information, reviewed fee and quote validity information.

The single-use inquiry relationship remains a proposed design decision and must be identified accordingly.

**D. Payment lifecycle**

The payments status must support exactly these eight values:

- Initiated
- FundsHeld
- SentToBiller
- Completed
- Failed
- Unknown
- Rejected
- Refunded

Preserve the nine official transitions.

Completed, Rejected and Refunded remain final.

Do not add Accepted, Pending or Processing as payment states.

Store each successful transition in payment_state_history, including the initial Initiated record.

Preserve transition reasons, customer-facing failure explanations and relevant diagnostic information.

Document which lifecycle invariants require application-level enforcement or transactional database logic rather than ordinary foreign keys or CHECK constraints.

**E. Financial records**

- Use exact-decimal PostgreSQL NUMERIC types for monetary amounts.
- Do not use FLOAT, REAL or DOUBLE PRECISION for money.
- Document the proposed precision and scale.
- Preserve the monetary rounding policy as unresolved where appropriate.
- Use payment_financial_records to record realized gross fee income and commission expense.
- Enforce at most one financial record per payment.
- Only Completed payments may have a financial record.
- Positive commission expense must reference the corresponding agent-wallet commission ledger credit.
- Preserve historical fee and commission snapshots.
- Do not create an artificial platform wallet or customer.
- Net fee income may be derived from gross fee income minus commission expense.
- Financial records and ledger entries must be immutable.
- Do not imply that immutability is enforced by column types alone.

**F. Biller integration and asynchronous processing**

- Preserve the required ElectroCo, AquaCo and TopUpNet integrations.
- Use configured adapter codes rather than provider-specific database tables.
- NetCo remains optional.
- Support callback correlation, authentication results and deduplication.
- Invalid or unmatched callbacks must remain recordable even without a corresponding payment.
- Duplicate callbacks must be ignored financially and logged.
- Do not use uniqueness constraints that prevent recording duplicate receipt evidence when required.
- Preserve unique payment and retry-attempt combinations.
- Support status queries after 1, 5 and 15 minutes.
- Support durable work for dispatch, outcome processing, automatic hold release and notification events.
- If using outbox_events for multiple durable work types, clearly distinguish their types, processing statuses, retry information, claim recovery and deduplication.
- Keep durable dispatch recovery and provider idempotency limitations explicitly unresolved.
- Unknown payments retain held funds.

**G. Fees, commissions and fraud rules**

- Support fixed, percentage, tiered and promotional zero-fee pricing.
- Preserve configurable fee rules and historical versions.
- Support biller-specific promotional periods.
- Preserve the configurable CommissionPolicy with a default commission rate of 40%.
- A separate commission policy table is not mandatory if configuration is represented consistently.
- Support configurable single-payment and daily limits.
- Preserve Basic and Verified verification levels.
- Support velocity-rule enforcement using payment history and temporary account-blocking information.
- Do not silently approve unresolved daily-limit and velocity-counting policies.

**H. Notifications**

- Support SMS, email and push channels.
- Preserve Pending, Delivered and Undelivered notification statuses.
- Store payment reference, recipient, event type, channel, template key, rendered content, retry count, next retry time and delivery diagnostics.
- Retain rendered subject where applicable.
- Prevent duplicate notification creation through a unique payment, recipient, event type and channel combination.
- Support an initial delivery attempt followed by three retries.
- Message templates may remain configuration-based.
- Notification failure must never change the payment lifecycle.

**I. Reconciliation**

- Use reconciliation_results instead of the previously proposed reconciliation_discrepancies table.
- Support both successful reconciliation matches and discrepancies.
- Preserve settlement records and daily reconciliation reports.
- A reconciliation result may reference a payment, a settlement record or both.
- At least one of those references must exist.
- Support Matched, MissingSettlementRecord, MissingLocalPayment, AmountMismatch, StatusMismatch and AmountAndStatusMismatch result types.
- Preserve biller ownership and historical reconciliation evidence.
- Do not silently change final payment states.
- Authoritative settlement evidence may resolve Unknown through the official payment lifecycle only.

**J. Auditing and provisional refunds**

- Audit every financial movement and administrative action.
- Store responsible actor information, action, affected entity, reason and timestamp.
- Allow system-generated audit records without a human actor.
- Preserve references to ledger entries, payment financial records and provisional refund requests where appropriate.
- Retain financial and audit history after account or biller deactivation.
- Avoid inappropriate cascading deletes of financial records.
- Include refund_requests as a clearly marked provisional FR-27 table.
- Preserve Pending, Approved and Rejected request statuses.
- Store the requester, associated Completed payment, reason, reviewer and review decision.
- Do not introduce completed-payment financial refund execution.
- Approval must not modify the original Completed payment or create wallet movements.

**K. Readability and scope**

- Keep the diagram suitable for academic submission and individual discussion.
- Avoid unnecessarily long notes, repeated requirements and decorative elements.
- Aim for rendered dimensions below 6,000 pixels in both directions.
- Preserve essential columns, keys, relationships and constraints rather than producing an excessively detailed implementation specification.
- Use concise notes or source comments for complex invariants that cannot be expressed directly in crow's foot notation.
- Clearly distinguish database-enforced constraints from application-level guarantees.
- Include concise FR traceability and the actual table count in source comments.
- Do not generate SQL migrations, backend implementation code or additional diagrams.
- Do not modify previously accepted diagrams or repository files.

**5. Expected Output**

Return only one complete PlantUML ER diagram source, beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/06-database-er.puml

Before returning the source, verify:

1. At least 10 database tables are represented.
2. Every table has an appropriate primary key.
3. Foreign keys and relationship cardinalities are consistent.
4. Nullable references match the accepted domain model.
5. Exact-decimal money types are used.
6. Idempotency and financial uniqueness constraints are represented.
7. Ledger-derived accounting is preserved.
8. Successful payment, failed-payment refund and asynchronous workflows are supported.
9. ReconciliationResult replaces the previous discrepancy-only design.
10. Notification and durable work processing are supported.
11. FR-27 remains provisional and separate from the payment lifecycle.
12. The schema remains consistent with all five accepted diagrams.
13. PlantUML syntax and readability are appropriate.

Do not claim successful rendering, database execution or constraint testing unless these activities have actually been performed.

Stop after returning the complete ER diagram source.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/06-database-er.puml
' Diagram: Database Entity-Relationship Diagram
' Notation: Information Engineering (Crow's Foot)
' Baseline: Design Foundation Revision 2 and five accepted diagrams
' Sources: Official Student Brief, requirements.md, Team Alignment
' UML and prompting guidance: Labs 1, 2 and 5
'
' Database: PostgreSQL
' Total tables: 24 (22 core candidate + 2 proposed)
'
' Attribute notation:
' *       = NOT NULL
' No *    = Nullable
' PK      = Primary Key
' FK      = Foreign Key
' UQ      = Unique Constraint
'
' Monetary precision: NUMERIC(18,2), proposed.
' Percentage precision: NUMERIC(9,6), proposed.
' All monetary values are EGP and use exact-decimal arithmetic.
' Final rounding policy remains unresolved.

title PayLink - Database Entity-Relationship Diagram

skinparam shadowing false
skinparam packageStyle rectangle
skinparam linetype polyline
skinparam defaultFontSize 12

hide circle
hide methods

' ==================== 1. Accounts and Wallet ====================

package "Accounts and Wallet" {

    entity "users" as users {
        * id : UUID <<PK>>
        --
        * identifier : VARCHAR(255) <<UQ>>
        * password_hash : TEXT
        * role : VARCHAR(20)
        * verification_level : VARCHAR(10)
        phone_number : VARCHAR(30)
        email : VARCHAR(255)
        * manual_blocked : BOOLEAN
        blocked_until : TIMESTAMPTZ
        * created_at : TIMESTAMPTZ
    }

    entity "wallets" as wallets {
        * id : UUID <<PK>>
        --
        * owner_id : UUID <<FK, UQ>>
        * currency : CHAR(3)
        * created_at : TIMESTAMPTZ
    }

    entity "ledger_entries" as ledger_entries {
        * id : UUID <<PK>>
        --
        * wallet_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        wallet_topup_id : UUID <<FK>>
        * operation_key : VARCHAR(255) <<UQ>>
        * movement_type : VARCHAR(30)
        * amount : NUMERIC(18,2)
        * available_delta : NUMERIC(18,2)
        * held_delta : NUMERIC(18,2)
        * transaction_reference : VARCHAR(100)
        * created_at : TIMESTAMPTZ
    }

    entity "wallet_topups" as wallet_topups {
        * id : UUID <<PK>>
        --
        * wallet_id : UUID <<FK>>
        confirming_agent_id : UUID <<FK>>
        * reference : VARCHAR(100) <<UQ>>
        * amount : NUMERIC(18,2)
        * method : VARCHAR(20)
        * status : VARCHAR(20)
        * created_at : TIMESTAMPTZ
        confirmed_at : TIMESTAMPTZ
    }

    entity "fund_holds" as fund_holds {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK, UQ>>
        * wallet_id : UUID <<FK>>
        * amount : NUMERIC(18,2)
        * status : VARCHAR(15)
        * created_at : TIMESTAMPTZ
        resolved_at : TIMESTAMPTZ
    }

    users ||--o| wallets : owns
    wallets ||--o{ ledger_entries : records
    wallets ||--o{ wallet_topups : receives
    wallets ||--o{ fund_holds : reserves
    users |o--o{ wallet_topups : confirming agent
    wallet_topups |o--o{ ledger_entries : funding movement

    note bottom of wallets
        Available balance = SUM(available_delta)
        Held balance = SUM(held_delta)

        No independently editable balances.

        Customer/Agent: exactly one wallet.
        Staff-only accounts: no wallet.
    end note

    ' CHECK users.role:
    ' Customer, Agent, Administrator, Support.
    '
    ' CHECK users.verification_level: Basic, Verified.
    ' Manual blocking and temporary blocking are independent.
    '
    ' Authentication credential storage is a proposed design.
    ' Notification destination and verification policies remain open.
    '
    ' CHECK wallets.currency = 'EGP'.
    ' Unique owner_id enforces at most one wallet per account.
    ' Role-dependent wallet ownership requires transactional enforcement.
    '
    ' CHECK wallet_topups.method: SimulatedCard, AgentCash.
    ' CHECK wallet_topups.status: Pending, Confirmed, Rejected.
    ' CHECK wallet_topups.amount > 0.
    ' AgentCash requires confirming_agent_id.
    ' SimulatedCard has no confirming agent.
    ' Confirming actor must have the authorized Agent role.
    '
    ' CHECK fund_holds.status: Active, Captured, Released.
    ' CHECK fund_holds.amount > 0.
    ' Active holds have no resolved_at; resolved holds require it.
    ' Capture and release are mutually exclusive terminal operations.
}

' ==================== 2. Biller Catalog ====================

package "Biller Catalog" {

    entity "service_categories" as service_categories {
        * id : UUID <<PK>>
        --
        * name : VARCHAR(100) <<UQ>>
        * active : BOOLEAN
    }

    entity "billers" as billers {
        * id : UUID <<PK>>
        --
        * code : VARCHAR(50) <<UQ>>
        * name : VARCHAR(150)
        * adapter_code : VARCHAR(100)
        * active : BOOLEAN
    }

    entity "biller_services" as biller_services {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * category_id : UUID <<FK>>
        * name : VARCHAR(150)
        * required_input_fields : JSONB
        min_amount : NUMERIC(18,2)
        max_amount : NUMERIC(18,2)
        * active : BOOLEAN
    }

    billers ||--o{ biller_services : offers
    service_categories ||--o{ biller_services : categorizes

    ' Required configured adapters:
    ' ElectroCo, AquaCo and TopUpNet.
    ' NetCo is optional.
    '
    ' No provider-specific database tables.
    ' CHECK configured amount limits are non-negative
    ' and min_amount <= max_amount when both exist.
    '
    ' Disabled billers/services are unavailable for new payments.
    ' Historical references and pending outcomes remain valid.
}

' ==================== 3. Payment Processing ====================

package "Payment Processing" {

    entity "bill_inquiries" as bill_inquiries {
        * id : UUID <<PK>>
        --
        * customer_id : UUID <<FK>>
        * service_id : UUID <<FK>>
        * fee_rule_id : UUID <<FK>>
        * fee_rule_version : VARCHAR(50)
        promotion_id : UUID <<FK>>
        * account_reference : VARCHAR(150)
        * account_inputs : JSONB
        biller_inquiry_reference : VARCHAR(150)
        customer_name : VARCHAR(255)
        * bill_amount : NUMERIC(18,2)
        * quoted_fee : NUMERIC(18,2)
        * total_amount : NUMERIC(18,2)
        * created_at : TIMESTAMPTZ
        expires_at : TIMESTAMPTZ
    }

    entity "payments" as payments {
        * id : UUID <<PK>>
        --
        * reference : VARCHAR(100) <<UQ>>
        * customer_id : UUID <<FK>>
        * initiated_by_id : UUID <<FK>>
        * payer_wallet_id : UUID <<FK>>
        agent_id : UUID <<FK>>
        * inquiry_id : UUID <<FK>>
        * service_id : UUID <<FK>>
        * fee_rule_id : UUID <<FK>>
        * fee_rule_version : VARCHAR(50)
        promotion_id : UUID <<FK>>
        commission_policy_version : VARCHAR(50)
        * bill_amount : NUMERIC(18,2)
        * service_fee : NUMERIC(18,2)
        * total_amount : NUMERIC(18,2)
        * commission_amount : NUMERIC(18,2)
        * status : VARCHAR(20)
        biller_reference : VARCHAR(150)
        failure_reason_code : VARCHAR(100)
        failure_message : TEXT
        * idempotency_key : VARCHAR(255)
        * request_fingerprint : TEXT
        * created_at : TIMESTAMPTZ
        completed_at : TIMESTAMPTZ
        --
        UQ (initiated_by_id, idempotency_key)
        Proposed UQ (inquiry_id)
    }

    entity "payment_state_history" as payment_state_history {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * sequence_number : INTEGER
        previous_state : VARCHAR(20)
        * new_state : VARCHAR(20)
        reason_code : VARCHAR(100)
        * reason : TEXT
        customer_message : TEXT
        provider_error_code : VARCHAR(100)
        * created_at : TIMESTAMPTZ
        --
        UQ (payment_id, sequence_number)
    }

    entity "payment_retries" as payment_retries {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * attempt_number : SMALLINT
        * scheduled_at : TIMESTAMPTZ
        executed_at : TIMESTAMPTZ
        outcome_type : VARCHAR(20)
        outcome_details : JSONB
        --
        UQ (payment_id, attempt_number)
    }

    bill_inquiries ||--o| payments : confirmed quote
    payments ||--|{ payment_state_history : lifecycle
    payments ||--o{ payment_retries : status queries

    note bottom of payments
        Exactly eight permitted statuses.

        Idempotency:
        Same actor/key and fingerprint = replay.
        Same actor/key, different fingerprint = conflict.

        Single-use inquiry is proposed, not final.
        Agent-assisted paying wallet policy remains open.
    end note

    ' PaymentRequestIdentity is application-level metadata
    ' persisted in payments, not a separate table.
    '
    ' CHECK bill_amount > 0; service_fee >= 0.
    ' CHECK total_amount = bill_amount + service_fee.
    ' CHECK commission_amount BETWEEN 0 AND service_fee.
    ' No participating agent implies zero commission.
    '
    ' Apply equivalent monetary checks to bill_inquiries.
    ' expires_at, when present, must follow created_at.
    '
    ' Payment must match the reviewed inquiry's customer,
    ' service, pricing rule/version, promotion and amounts.
    ' Cross-table consistency requires transactional validation.
    '
    ' Proposed UNIQUE(inquiry_id) enforces single use.
    ' If not approved, the relationship becomes one-to-many.
    '
    ' CHECK payment_retries.attempt_number BETWEEN 1 AND 3.
    ' Status-query schedule: 1, 5 and 15 minutes.
    ' Absolute versus successive timing remains unresolved.
}

' ==================== 4. Biller Integration ====================

package "Biller Integration" {

    entity "biller_callbacks" as biller_callbacks {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        external_event_id : VARCHAR(150)
        external_reference : VARCHAR(150)
        deduplication_key : VARCHAR(255)
        * authentication_result : VARCHAR(20)
        * is_canonical : BOOLEAN
        outcome_type : VARCHAR(20)
        normalized_outcome : JSONB
        provider_error_code : VARCHAR(100)
        * processing_result : VARCHAR(30)
        * received_at : TIMESTAMPTZ
        processed_at : TIMESTAMPTZ
    }

    ' Each callback receipt gets its own primary key.
    ' Invalid, unmatched and duplicate receipts are retained.
    '
    ' Proposed partial unique index:
    ' UNIQUE(biller_id, deduplication_key)
    ' WHERE is_canonical = TRUE.
    '
    ' Canonical receipts must be authenticated, valid,
    ' correlated and have a non-null deduplication key.
    ' Duplicate receipts are recorded with is_canonical = FALSE.
    '
    ' Deduplication admission and creation of durable outcome
    ' work must occur atomically.
    '
    ' Callback authentication, event identity and exact
    ' deduplication-key derivation remain unresolved.
    '
    ' Biller FK identifies the configured callback endpoint.
    ' A payment FK is optional for invalid/unmatched receipts.
    '
    ' Biller outcomes:
    ' Confirmed, Refused, Accepted, Indeterminate.
    ' These are NOT additional payment states.
}

' ==================== 5. Fees and Commissions ====================

package "Fees and Commissions" {

    entity "fee_rules" as fee_rules {
        * id : UUID <<PK>>
        --
        * category_id : UUID <<FK>>
        * version : VARCHAR(50)
        * strategy_type : VARCHAR(20)
        * configured_values : JSONB
        * effective_from : TIMESTAMPTZ
        effective_to : TIMESTAMPTZ
        --
        UQ (category_id, version)
        UQ (id, version)
    }

    entity "promotions" as promotions {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * start_at : TIMESTAMPTZ
        * end_at : TIMESTAMPTZ
        * active : BOOLEAN
    }

    entity "payment_financial_records" as financial_records {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK, UQ>>
        * gross_fee_income : NUMERIC(18,2)
        * commission_expense : NUMERIC(18,2)
        commission_ledger_entry_id : UUID <<FK, UQ>>
        * recorded_at : TIMESTAMPTZ
    }

    note bottom of financial_records
        One immutable record per Completed payment.

        Net income = gross fee - commission expense.

        Positive commission requires the matching
        agent-wallet commission ledger credit.

        No platform wallet or artificial customer.
    end note

    ' Fee strategies: Fixed, Percentage, Tiered and Zero.
    ' Promotion applies a zero fee when eligible.
    '
    ' configured_values contains validated strategy parameters.
    ' Parse monetary/rate values using exact-decimal arithmetic.
    '
    ' Electricity/water: fixed EGP 2.50.
    ' Mobile: 1.5%, minimum EGP 1.
    ' Internet: EGP 2 up to EGP 200, otherwise EGP 4.
    '
    ' Fee-rule updates create new historical versions.
    ' Composite FK (fee_rule_id, fee_rule_version) references
    ' fee_rules(id, version) in inquiries and payments.
    '
    ' CHECK promotions.start_at < promotions.end_at.
    ' Promotion overlap policy remains unresolved.
    '
    ' CommissionPolicy uses versioned configuration.
    ' Default commission rate: 0.400000 (40%).
    ' Preserve policy version and calculated amount in payments.
    ' No separate CommissionPolicy table is required.
    '
    ' CHECK gross_fee_income >= 0.
    ' CHECK commission_expense BETWEEN 0 AND gross_fee_income.
    ' Positive commission requires commission_ledger_entry_id.
    ' Zero commission requires no commission ledger reference.
    '
    ' Cross-table checks enforce Completed status, actual
    ' commission credit and financial snapshot consistency.
}

' ==================== 6. Fraud Checks ====================

package "Fraud Checks" {

    entity "limit_rules" as limit_rules {
        * id : UUID <<PK>>
        --
        * version : VARCHAR(50)
        * verification_level : VARCHAR(10)
        * daily_limit : NUMERIC(18,2)
        * minimum_amount : NUMERIC(18,2)
        * maximum_amount : NUMERIC(18,2)
        * effective_from : TIMESTAMPTZ
        effective_to : TIMESTAMPTZ
        --
        UQ (verification_level, version)
    }

    ' Default configurable limit values:
    ' Basic daily limit = EGP 5,000.
    ' Verified daily limit = EGP 30,000.
    ' Single-payment range = EGP 5 to EGP 10,000.
    '
    ' CHECK verification_level: Basic or Verified.
    ' CHECK minimum_amount > 0.
    ' CHECK maximum_amount >= minimum_amount.
    ' CHECK daily_limit > 0.
    '
    ' Velocity policy uses versioned application configuration:
    ' More than five payments in 60 seconds
    ' triggers a ten-minute temporary block.
    '
    ' Payment history supports usage calculations.
    ' Account-level locking prevents concurrent limit violations.
    '
    ' Amount basis, daily timezone, counted states,
    ' velocity-counting policy and block trigger remain unresolved.
}

' ==================== 7. Notifications ====================

package "Notifications" {

    entity "notifications" as notifications {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * recipient_id : UUID <<FK>>
        * event_type : VARCHAR(30)
        * channel : VARCHAR(10)
        * template_key : VARCHAR(100)
        rendered_subject : TEXT
        * message_content : TEXT
        * status : VARCHAR(20)
        * retry_count : SMALLINT
        first_attempt_at : TIMESTAMPTZ
        next_retry_at : TIMESTAMPTZ
        last_error_code : VARCHAR(100)
        last_error_message : TEXT
        * created_at : TIMESTAMPTZ
        delivered_at : TIMESTAMPTZ
        --
        UQ (payment_id, recipient_id,
            event_type, channel)
    }

    ' CHECK channel: SMS, Email, Push.
    ' CHECK status: Pending, Delivered, Undelivered.
    ' CHECK event_type: PaymentCompleted, PaymentFailed
    ' for the currently defined outcome notification workflow.
    '
    ' CHECK retry_count BETWEEN 0 AND 3.
    ' Initial delivery is separate from three retries.
    ' Delivered requires delivered_at.
    ' Undelivered requires exhausted retry attempts.
    '
    ' Templates remain configuration-based.
    ' Retain rendered content and subject for consistent retries.
    '
    ' SMS and push are mandatory on completion/failure.
    ' Email triggers and retry intervals remain unresolved.
    '
    ' Failure messages preserve the customer-facing reason.
    ' No definitive outcome notification for Unknown.
    ' Delivery failure cannot change the payment lifecycle.
    ' Additional refund confirmation remains provisional.
}

' ==================== 8. Reconciliation ====================

package "Reconciliation" {

    entity "settlement_records" as settlement_records {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * external_reference : VARCHAR(150)
        * amount : NUMERIC(18,2)
        * outcome : VARCHAR(20)
        * settlement_date : DATE
        source_reference : TEXT
        * imported_at : TIMESTAMPTZ
    }

    entity "reconciliation_reports" as reconciliation_reports {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * report_date : DATE
        * generated_at : TIMESTAMPTZ
    }

    entity "reconciliation_results" as reconciliation_results {
        * id : UUID <<PK>>
        --
        * report_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        settlement_record_id : UUID <<FK>>
        * result_type : VARCHAR(40)
        * description : TEXT
        reviewed_at : TIMESTAMPTZ
    }

    reconciliation_reports ||--o{ reconciliation_results : contains
    settlement_records |o--o{ reconciliation_results : settlement evidence

    note bottom of reconciliation_results
        Payment and settlement references
        are individually optional.

        At least one must exist.

        Successful matches and discrepancies
        are both retained.
    end note

    ' CHECK result_type:
    ' Matched, MissingSettlementRecord, MissingLocalPayment,
    ' AmountMismatch, StatusMismatch, AmountAndStatusMismatch.
    '
    ' CHECK at least one source reference is present.
    ' MissingSettlementRecord: payment only.
    ' MissingLocalPayment: settlement record only.
    ' Matched and mismatch types: both references required.
    '
    ' Payment and settlement evidence must belong to
    ' the reconciliation report's biller.
    '
    ' Compare bill principal, not total wallet charge.
    ' A matched result records successful reconciliation.
    '
    ' Only authoritative evidence may resolve Unknown.
    ' Conflicting final outcomes are reported, not overwritten.
    ' Settlement completeness and authority remain unresolved.
}

' ==================== Provisional FR-27 ====================

package "Payment Processing - Optional FR-27" {

    entity "refund_requests" as refund_requests <<Provisional>> {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * requested_by_id : UUID <<FK>>
        * request_reason : TEXT
        * status : VARCHAR(15)
        * requested_at : TIMESTAMPTZ
        reviewed_by_id : UUID <<FK>>
        reviewed_at : TIMESTAMPTZ
        review_comment : TEXT
    }

    ' FR-27 [Could] - Provisional request-review workflow.
    '
    ' CHECK status: Pending, Approved, Rejected.
    ' Pending: no reviewer or review timestamp.
    ' Approved/Rejected: reviewer and timestamp required.
    '
    ' Requester must own the referenced Completed payment.
    ' Reviewer must be an authorized Support employee.
    ' Only Pending requests may be approved or rejected.
    '
    ' Approval does not execute a financial refund.
    ' Payment remains Completed; no ledger movement occurs.
    ' Request eligibility and repeated-request rules remain open.
}

' ==================== Shared Infrastructure ====================

package "Shared Infrastructure" {

    entity "audit_logs" as audit_logs {
        * id : UUID <<PK>>
        --
        actor_id : UUID <<FK>>
        * actor_type : VARCHAR(20)
        system_actor : VARCHAR(100)
        * action : VARCHAR(100)
        * entity_type : VARCHAR(100)
        * entity_reference : VARCHAR(255)
        ledger_entry_id : UUID <<FK>>
        financial_record_id : UUID <<FK>>
        refund_request_id : UUID <<FK>>
        * reason : TEXT
        details : JSONB
        * created_at : TIMESTAMPTZ
    }

    entity "outbox_events" as outbox_events <<Proposed>> {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        callback_id : UUID <<FK>>
        * event_key : VARCHAR(255) <<UQ>>
        * event_type : VARCHAR(40)
        * payload : JSONB
        * status : VARCHAR(20)
        * attempt_count : INTEGER
        * available_at : TIMESTAMPTZ
        claim_token : UUID
        claimed_until : TIMESTAMPTZ
        last_error : TEXT
        * created_at : TIMESTAMPTZ
        processed_at : TIMESTAMPTZ
    }

    ' Audit records may identify a user or system actor.
    ' Human actors require actor_id.
    ' System-generated actions identify system_actor.
    ' entity_type and entity_reference support other audited objects.
    '
    ' Audit recording is mandatory for all money movements
    ' and administrative actions, not just explicitly linked entities.
    '
    ' Proposed durable work/event types:
    ' PaymentDispatchRequested
    ' BillerOutcomeReceived
    ' FailedHoldReleaseRequested
    ' PaymentCompleted
    ' PaymentFailed
    '
    ' Proposed processing statuses:
    ' Pending, Claimed, Processed, NeedsReview.
    ' These statuses are independent of PaymentStatus.
    '
    ' event_key uniquely identifies a logical work item.
    ' attempt_count >= 0; available_at controls retry eligibility.
    '
    ' Claimed work requires a claim token and expiry.
    ' Expired claims may be safely reclaimed.
    ' Workers must validate claim ownership before completion.
    '
    ' Processed requires processed_at.
    ' NeedsReview retains unresolved work and diagnostic evidence.
    '
    ' Durable outcome work and financial effects commit atomically.
    ' Notification events are consumed only after commit.
    '
    ' Dispatch crash recovery, claim duration, retry timing
    ' and provider idempotency guarantees remain unresolved.
    ' A stable reference alone does not guarantee safe resubmission.
}

' ==================== Cross-Module Relationships ====================

' Inquiry ownership and service selection.

users ||--o{ bill_inquiries : customer
biller_services ||--o{ bill_inquiries : selected service

' Distinct payment participants.

users ||--o{ payments : customer
users ||--o{ payments : initiating actor
users |o--o{ payments : participating agent
wallets ||--o{ payments : paying wallet
biller_services ||--o{ payments : payment target

' Holds and immutable wallet movements.

payments ||--o| fund_holds : reserves funds
payments |o--o{ ledger_entries : payment movements

' Pricing history and promotional snapshots.

service_categories ||--o{ fee_rules : pricing
billers ||--o{ promotions : promotional periods

fee_rules ||--o{ bill_inquiries : quoted rule
promotions |o--o{ bill_inquiries : quoted promotion

fee_rules ||--o{ payments : applied rule
promotions |o--o{ payments : applied promotion

' Realized fee income and commission accounting.

payments ||--o| financial_records : financial recognition
ledger_entries |o--o| financial_records : commission credit

' Biller callback correlation.

billers ||--o{ biller_callbacks : callback source
payments |o--o{ biller_callbacks : correlated payment

' Independent notification processing.

payments ||--o{ notifications : outcome messages
users ||--o{ notifications : recipient

' Settlement evidence and reconciliation.

billers ||--o{ settlement_records : settlement data
billers ||--o{ reconciliation_reports : daily reports
payments |o--o{ reconciliation_results : local payment

' Provisional completed-payment refund requests.

payments ||--o{ refund_requests : refund requests
users ||--o{ refund_requests : requesting customer
users |o--o{ refund_requests : reviewing support

' Financial and administrative auditing.

users |o--o{ audit_logs : responsible user
ledger_entries |o--|{ audit_logs : movement audit
financial_records |o--|{ audit_logs : financial audit
refund_requests |o--|{ audit_logs : request audit

' Durable asynchronous work.

payments ||--o{ outbox_events : durable work
biller_callbacks |o--o{ outbox_events : callback outcome

' ==================== Ledger Integrity Constraints ====================
'
' Database-enforced row constraints:
'
' Every ledger entry references exactly one of:
' - payment_id
' - wallet_topup_id
'
' CHECK amount > 0.
' Monetary values and deltas must be finite exact decimals.
'
' CHECK movement_type and corresponding delta/source rules:
'
' Movement          Available delta   Held delta   Source
' ---------------------------------------------------------
' WalletTopUp       +amount           0            Top-up
' FundHold          -amount           +amount      Payment
' HoldCapture        0                -amount      Payment
' HoldRelease       +amount           -amount      Payment
' CommissionCredit  +amount           0            Payment
'
' UNIQUE(operation_key) prevents repeated financial operations.
'
' Additional proposed partial unique indexes:
'
' UNIQUE(payment_id, movement_type)
' WHERE payment_id IS NOT NULL.
'
' UNIQUE(wallet_topup_id)
' WHERE movement_type = 'WalletTopUp'.
'
' UNIQUE(payment_id)
' WHERE movement_type IN ('HoldCapture', 'HoldRelease').
'
' These prevent multiple reservations, captures, releases,
' commission credits and simultaneous capture/release records.
'
' Transactional cross-table enforcement:
'
' - Ledger movement amount must match its source operation.
' - Hold wallet must match the payment's payer_wallet_id.
' - Hold amount must equal the payment's original total_amount.
' - Capture and release must reference an existing active hold.
' - CommissionCredit must belong to the participating agent's wallet.
' - Top-up credit must belong to the funded wallet.
' - Available and held balance aggregates cannot become negative.
'
' Ledger entries are append-only.
' UPDATE and DELETE must be prevented through database permissions
' and/or protective triggers, not merely through column types.

' ==================== Official Payment Lifecycle ====================
'
' CHECK payments.status and payment_state_history state values:
'
' Initiated
' FundsHeld
' SentToBiller
' Completed
' Failed
' Unknown
' Rejected
' Refunded
'
' Only these nine business-state transitions are permitted:
'
' Initiated    -> FundsHeld
' Initiated    -> Rejected
' FundsHeld    -> SentToBiller
' SentToBiller -> Completed
' SentToBiller -> Failed
' SentToBiller -> Unknown
' Unknown      -> Completed
' Unknown      -> Failed
' Failed       -> Refunded
'
' Initial history record:
' sequence_number = 1
' previous_state IS NULL
' new_state = 'Initiated'
'
' Subsequent history records require previous_state.
' A CHECK constraint can validate each recorded state pair.
'
' However, continuity with the previous history record,
' current payment status and financial effects requires
' PaymentState validation and transactional enforcement.
'
' Payment creation and the initial history record are atomic.
' Every transition appends an immutable history record.
'
' Payment state        Required historical hold condition
' ---------------------------------------------------------
' Initiated            No hold
' Rejected             No hold
' FundsHeld            Active
' SentToBiller         Active
' Unknown              Active
' Failed               Active
' Completed            Captured
' Refunded             Released
'
' Completed, Rejected and Refunded are final.
' Unknown must never be automatically refunded.
' TopUpNet acceptance leaves SentToBiller unchanged.
'
' Failed -> Refunded is committed only after hold release.
' FR-27 approval cannot modify payments.status.
'
' completed_at is required for Completed payments
' and absent for other payment states.
'
' Recovery when a FundsHeld payment cannot be dispatched
' remains unresolved; no unauthorized transition is assumed.

' ==================== Transactional Financial Guarantees ====================
'
' Ordinary foreign keys and CHECK constraints cannot independently
' guarantee multi-row financial consistency.
'
' Reservation transaction:
' - Serialize initiating actor/idempotency key.
' - Lock applicable account and daily-limit subjects.
' - Lock paying wallet and derive ledger balances.
' - Validate funds and applicable rules.
' - Create one hold, ledger entry, state history, audit
'   and durable dispatch work atomically.
'
' Completion transaction:
' - Lock payment, hold and affected wallets.
' - Validate definitive success and an active hold.
' - Capture existing held funds exactly once.
' - Credit applicable agent commission exactly once.
' - Create one immutable payment_financial_records record.
' - Commit Completed, history, financial audit and outcome event.
'
' Failed-payment refund transaction:
' - Lock payment, hold and original paying wallet.
' - Validate Failed state and active hold.
' - Release the original total amount exactly once.
' - Append HoldRelease, record Refunded, history and audit.
' - Complete durable hold-release work atomically.
'
' No commission expense or fee income is recognized for
' unsuccessful payments.
'
' Consistent locking order must be shared across operations.
' External network calls occur outside financial transactions.
' Failed transactions roll back all related financial changes.
' An uncertain commit result must be checked before retry.
'
' Application guarantees and/or database triggers enforce:
' - Exactly one hold for qualifying payments.
' - Exactly one financial record for Completed payments.
' - No financial record for other payment states.
' - Positive commission matches the actual agent ledger credit.
' - Every money movement has corresponding audit evidence.
'
' Immutable records:
' ledger_entries, payment_financial_records,
' payment_state_history and audit_logs.
'
' Use restrictive deletion policies for historical references.
' Do not cascade-delete financial or audit history.
' Deactivation preserves all historical relationships.

' ==================== Proposed Supporting Indexes ====================
'
' payments(customer_id, created_at)
' payments(initiated_by_id, created_at)
' payments(payer_wallet_id, created_at)
' payments(status, created_at)
' payments(service_id, created_at)
' ledger_entries(wallet_id, created_at)
' payment_retries(scheduled_at)
' biller_callbacks(biller_id, external_reference)
' notifications(status, next_retry_at)
' outbox_events(status, available_at)
' settlement_records(biller_id, settlement_date)
' reconciliation_reports(biller_id, report_date)
' audit_logs(entity_type, entity_reference, created_at)
'
' Index selection and performance require Phase 2 verification.

' ==================== Functional Requirement Traceability ====================
'
' FR-1  [Must]   users
' FR-2  [Should] users.verification_level
' FR-3  [Must]   wallets, ledger_entries
' FR-4  [Must]   wallet_topups, ledger_entries
' FR-5  [Must]   ledger_entries and derived balances
' FR-6  [Must]   billers, biller_services, service_categories
' FR-7  [Must]   biller_services.required_input_fields
' FR-8  [Must]   bill_inquiries, fee_rules, promotions
' FR-9  [Must]   payments, wallets, fund_holds
' FR-10 [Must]   payments request identity, operation uniqueness
' FR-11 [Must]   payments.status, payment_state_history
' FR-12 [Must]   fund_holds, ledger_entries, outbox_events
' FR-13 [Must]   payment_retries, payments, reconciliation_results
' FR-14 [Must]   biller_callbacks, outbox_events
' FR-15 [Must]   billers.adapter_code, biller_services
' FR-16 [Must]   fee_rules, promotions, confirmed pricing snapshots
' FR-17 [Should] payments.agent_id, commission snapshot,
'                payment_financial_records, ledger_entries
' FR-18 [Must]   limit_rules, payments, transaction locking
' FR-19 [Should] users.blocked_until, payment history
' FR-20 [Must]   payments, payment_state_history,
'                payment_retries, biller_callbacks
' FR-21 [Should] users.manual_blocked, audit_logs
' FR-22 [Must]   notifications, committed outcome events
' FR-23 [Should] notifications.retry_count, status, next_retry_at
' FR-24 [Should] fee_rules, limit_rules, audit_logs
' FR-25 [Must]   audit_logs and atomic financial auditing
' FR-26 [Should] settlement_records, reconciliation_reports,
'                reconciliation_results
' FR-27 [Could]  refund_requests - Provisional
' FR-28 [Could]  payments, payment_state_history,
'                payment_financial_records, biller_services
'
' Original priorities: 19 Must, 7 Should, 2 Could.

' ==================== Remaining Unresolved Decisions ====================
'
' - Agent-assisted wallet funding and authorization.
' - Verification evidence and approving role.
' - Quote expiry, reuse and TopUpNet inquiry contract.
' - Monetary rounding and promotion overlap.
' - Daily-limit basis, timezone and counted payment states.
' - Velocity counting and temporary-block trigger.
' - Request identity retention and replay semantics.
' - Callback authentication and deduplication identity.
' - Dispatch crash recovery and provider idempotency.
' - TopUpNet final-callback deadline.
' - Absolute versus successive payment retry intervals.
' - Authoritative settlement evidence and report semantics.
' - Notification destinations, email triggers and retry timing.
' - FR-27 eligibility and eventual financial execution mechanism.
'
' All remain provisional or unresolved according to the
' accepted design foundation and subsequent source reviews.

' ==================== Table Count and Static Review ====================
'
' Accounts and Wallet:       5 tables
' Biller Catalog:            3 tables
' Payment Processing:        4 core tables
' Biller Integration:        1 table
' Fees and Commissions:      3 tables
' Fraud Checks:              1 table
' Notifications:             1 table
' Reconciliation:            3 tables
' Shared Infrastructure:     1 core table
' --------------------------------------
' Core candidate tables:    22
'
' Proposed outbox_events:    1
' Provisional refund_requests: 1
' --------------------------------------
' Total represented tables: 24
'
' ReconciliationResult replaces the previous discrepancy-only design.
' Money, PaymentState, FeeStrategy, CommissionPolicy,
' NotificationTemplate, adapters and application services do not
' require additional database tables.
'
' Static review:
' - Every table has a primary key.
' - Foreign keys and cardinalities are represented.
' - Nullable references reflect optional domain associations.
' - Monetary columns use exact-decimal PostgreSQL types.
' - Ledger-derived accounting and financial uniqueness are preserved.
' - All eight payment states and nine transitions are preserved.
' - All 28 functional requirements are traceable.
' - Proposed and provisional functionality is explicitly identified.
'
' Database constraints described in comments are schema design
' specifications; they are not executed by PlantUML.
'
' Rendering, database execution and constraint testing
' have not been performed.

@enduml
~~~~

</details>

## 15. Design database ER diagram correction

- **Date** 2026-11-24
- **Author** Ahmed Ali
- **Stage** Design
- **AI tool and model** ChatGPT. Exact model identifier unavailable.
- **Summary** Included `outbox_events` in the 23-table working baseline, added recoverable claim and unique logical retry/delivery work, separated ambiguous external dispatch from reclaimable internal work, removed the core audit dependency on `refund_requests`, and added notification `destination_ref`. Total remains 24 tables including one provisional FR-27 table.
- **Verdict** Accepted at source-review level. All four issues in [Entry 14](#14-design-database-er-diagram) were addressed; eight modules, all 28 FRs and the eight-state/nine-transition lifecycle remain represented. Rendering, SQL constraint execution and worker recovery tests remain unverified.
- **Associated files** `docs/design/06-database-er.puml`.
- **Correction of** [Entry 14](#14-design-database-er-diagram).

<details>
<summary>Actual prompt</summary>

~~~~text
**1. Context / Role**

I have reviewed your generated PayLink PostgreSQL ER diagram against Design Foundation Revision 2 and the five previously accepted diagrams.

The overall schema is suitable and correctly represents 24 tables. However, several remaining architectural consistency issues require targeted refinement before final acceptance.

**2. Task**

Revise the existing ER diagram to address the following issues without unnecessarily redesigning or expanding the database.

**3. Identified Issues**

**Issue 1 — Durable outbox consistency**

The outbox_events table is marked as proposed, but the accepted pay-a-bill and failed-payment refund sequence diagrams depend on durable dispatch work, outcome processing, hold-release work and committed notification events.

Treat outbox_events as part of the working architectural design baseline, while preserving unresolved implementation details concerning dispatch recovery, claim durations and provider idempotency.

Distinguish recoverable internal work from financially ambiguous external payment dispatches. An expired work claim must not automatically authorize resubmission of a payment whose external outcome is uncertain.

**Issue 2 — Retry worker concurrency and recovery**

The payment_retries and notifications tables contain scheduling and execution information but do not clearly represent how scheduled work is uniquely claimed and recovered after worker failure.

The accepted pay-a-bill sequence diagram requires uniquely claimed status-query attempts and safe asynchronous processing.

Specify a consistent durable scheduling and claim mechanism for payment status queries and notification retries.

Prefer reusing outbox_events where appropriate rather than introducing unnecessary tables.

Preserve unique payment and retry-attempt combinations, notification deduplication and recoverable work claims.

Distinguish database-level duplicate protection from external notification-provider delivery guarantees.

**Issue 3 — Optional FR-27 dependency**

The core audit_logs table references the provisional refund_requests table.

Ensure that the core audit schema can exist independently if FR-27 is not approved.

Either identify the refund_request_id foreign key as a conditional schema extension or use the existing entity_type and entity_reference audit mechanism for provisional refund requests.

Preserve auditability without making optional functionality a dependency of the core schema.

**Issue 4 — Notification destinations**

The schema supports SMS, email and push notification channels but does not clearly explain how delivery destinations are resolved.

Represent a minimal mechanism suitable for simulated notification delivery.

Do not introduce unnecessary production device management or notification infrastructure.

Keep final notification destination requirements subject to approval.

**4. Constraints**

- Preserve all 28 functional requirements and their original priorities.
- Preserve the eight business modules.
- Preserve consistency with all five accepted diagrams.
- Maintain approximately 24 tables; avoid unnecessary new tables.
- Preserve exact-decimal PostgreSQL monetary types.
- Preserve immutable ledger entries and ledger-derived wallet balances.
- Preserve payment request idempotency and unique financial operation keys.
- Preserve exactly eight payment states and nine permitted transitions.
- Preserve one fund hold per qualifying payment.
- Preserve one PaymentFinancialRecord per Completed payment.
- Preserve fee income and agent commission accounting.
- Preserve callback deduplication while retaining duplicate receipt evidence.
- Preserve reconciliation_results for both successful matches and discrepancies.
- Preserve notification templates, rendered content and retry information.
- Preserve FR-27 as provisional request-review functionality only.
- Do not introduce completed-payment financial refund execution.
- Do not automatically refund Unknown payments.
- Do not silently resolve remaining business ambiguities.
- Use correct crow's foot relationships, primary keys, foreign keys and nullability.
- Clearly distinguish database constraints, transactional guarantees and application-level enforcement.
- Update the table count and classification to reflect any corrections.
- Reduce repetitive comments where possible.
- Maintain readable rendered dimensions and avoid the browser rendering-size issue encountered previously.
- Do not modify previously accepted diagrams or repository files.
- Do not generate SQL migrations or backend implementation code.

**5. Expected Output**

Return only the complete corrected PlantUML ER diagram source, beginning with @startuml and ending with @enduml.

Target filename:

/docs/design/06-database-er.puml

Before returning the diagram, verify that all four identified issues have been addressed and that the schema remains consistent with the accepted architectural design.

Do not claim successful rendering, database execution or constraint testing unless actually performed.

Stop after returning the corrected ER diagram.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
@startuml

' PayLink - Phase 1 Design Pack
' File: /docs/design/06-database-er.puml
' Diagram: Revised Database Entity-Relationship Diagram
' Notation: Information Engineering (Crow's Foot)
' Baseline: Design Foundation Revision 2 and five accepted diagrams
' Sources: Official Student Brief, requirements.md, Team Alignment
' UML guidance: Labs 1, 2 and 5
'
' Database: PostgreSQL
' Total: 24 tables (23 working baseline + 1 provisional FR-27).
' outbox_events is now part of the working architectural baseline.
'
' Attribute notation:
' *    = NOT NULL
' No * = Nullable
' PK   = Primary Key
' FK   = Foreign Key
' UQ   = Unique Constraint
'
' Monetary precision: NUMERIC(18,2), proposed.
' All monetary values are EGP and use exact-decimal arithmetic.
' Final monetary rounding policy remains unresolved.

title PayLink - Database Entity-Relationship Diagram

skinparam shadowing false
skinparam packageStyle rectangle
skinparam linetype polyline
skinparam defaultFontSize 12

hide circle
hide methods

' ==================== 1. Accounts and Wallet ====================

package "Accounts and Wallet" {

    entity "users" as users {
        * id : UUID <<PK>>
        --
        * identifier : VARCHAR(255) <<UQ>>
        * password_hash : TEXT
        * role : VARCHAR(20)
        * verification_level : VARCHAR(10)
        phone_number : VARCHAR(30)
        email : VARCHAR(255)
        * manual_blocked : BOOLEAN
        blocked_until : TIMESTAMPTZ
        * created_at : TIMESTAMPTZ
    }

    entity "wallets" as wallets {
        * id : UUID <<PK>>
        --
        * owner_id : UUID <<FK, UQ>>
        * currency : CHAR(3)
        * created_at : TIMESTAMPTZ
    }

    entity "ledger_entries" as ledger_entries {
        * id : UUID <<PK>>
        --
        * wallet_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        wallet_topup_id : UUID <<FK>>
        * operation_key : VARCHAR(255) <<UQ>>
        * movement_type : VARCHAR(30)
        * amount : NUMERIC(18,2)
        * available_delta : NUMERIC(18,2)
        * held_delta : NUMERIC(18,2)
        * transaction_reference : VARCHAR(100)
        * created_at : TIMESTAMPTZ
    }

    entity "wallet_topups" as wallet_topups {
        * id : UUID <<PK>>
        --
        * wallet_id : UUID <<FK>>
        confirming_agent_id : UUID <<FK>>
        * reference : VARCHAR(100) <<UQ>>
        * amount : NUMERIC(18,2)
        * method : VARCHAR(20)
        * status : VARCHAR(20)
        * created_at : TIMESTAMPTZ
        confirmed_at : TIMESTAMPTZ
    }

    entity "fund_holds" as fund_holds {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK, UQ>>
        * wallet_id : UUID <<FK>>
        * amount : NUMERIC(18,2)
        * status : VARCHAR(15)
        * created_at : TIMESTAMPTZ
        resolved_at : TIMESTAMPTZ
    }

    users ||--o| wallets : owns
    wallets ||--o{ ledger_entries : records
    wallets ||--o{ wallet_topups : receives
    wallets ||--o{ fund_holds : reserves
    users |o--o{ wallet_topups : confirming agent
    wallet_topups |o--o{ ledger_entries : funding movement

    note bottom of wallets
        Available = SUM(available_delta)
        Held = SUM(held_delta)

        Customer/Agent: exactly one wallet.
        Staff-only accounts: no wallet.

        No independently editable balances.
    end note

    ' Database CHECK constraints:
    ' users.role: Customer, Agent, Administrator, Support.
    ' users.verification_level: Basic, Verified.
    ' wallets.currency = 'EGP'.
    '
    ' wallet_topups.method: SimulatedCard, AgentCash.
    ' wallet_topups.status: Pending, Confirmed, Rejected.
    ' wallet_topups.amount > 0.
    ' AgentCash requires confirming_agent_id.
    ' SimulatedCard has no confirming agent.
    '
    ' fund_holds.status: Active, Captured, Released.
    ' fund_holds.amount > 0.
    ' Active holds have no resolved_at; resolved holds require it.
    '
    ' Role-dependent wallet ownership and confirming-agent
    ' authorization require transactional/application validation.
    ' Manual and temporary account blocks remain independent.
    ' All wallet funding is simulated.
}

' ==================== 2. Biller Catalog ====================

package "Biller Catalog" {

    entity "service_categories" as service_categories {
        * id : UUID <<PK>>
        --
        * name : VARCHAR(100) <<UQ>>
        * active : BOOLEAN
    }

    entity "billers" as billers {
        * id : UUID <<PK>>
        --
        * code : VARCHAR(50) <<UQ>>
        * name : VARCHAR(150)
        * adapter_code : VARCHAR(100)
        * active : BOOLEAN
    }

    entity "biller_services" as biller_services {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * category_id : UUID <<FK>>
        * name : VARCHAR(150)
        * required_input_fields : JSONB
        min_amount : NUMERIC(18,2)
        max_amount : NUMERIC(18,2)
        * active : BOOLEAN
    }

    billers ||--o{ biller_services : offers
    service_categories ||--o{ biller_services : categorizes

    ' Required adapters: ElectroCo, AquaCo, TopUpNet.
    ' NetCo remains optional.
    '
    ' CHECK configured limits are non-negative.
    ' CHECK min_amount <= max_amount when both exist.
    '
    ' Deactivation prevents new payments without deleting
    ' historical records or preventing pending outcome resolution.
}

' ==================== 3. Payment Processing ====================

package "Payment Processing" {

    entity "bill_inquiries" as bill_inquiries {
        * id : UUID <<PK>>
        --
        * customer_id : UUID <<FK>>
        * service_id : UUID <<FK>>
        * fee_rule_id : UUID <<FK>>
        * fee_rule_version : VARCHAR(50)
        promotion_id : UUID <<FK>>
        * account_reference : VARCHAR(150)
        * account_inputs : JSONB
        biller_inquiry_reference : VARCHAR(150)
        customer_name : VARCHAR(255)
        * bill_amount : NUMERIC(18,2)
        * quoted_fee : NUMERIC(18,2)
        * total_amount : NUMERIC(18,2)
        * created_at : TIMESTAMPTZ
        expires_at : TIMESTAMPTZ
    }

    entity "payments" as payments {
        * id : UUID <<PK>>
        --
        * reference : VARCHAR(100) <<UQ>>
        * customer_id : UUID <<FK>>
        * initiated_by_id : UUID <<FK>>
        * payer_wallet_id : UUID <<FK>>
        agent_id : UUID <<FK>>
        * inquiry_id : UUID <<FK>>
        * service_id : UUID <<FK>>
        * fee_rule_id : UUID <<FK>>
        * fee_rule_version : VARCHAR(50)
        promotion_id : UUID <<FK>>
        commission_policy_version : VARCHAR(50)
        * bill_amount : NUMERIC(18,2)
        * service_fee : NUMERIC(18,2)
        * total_amount : NUMERIC(18,2)
        * commission_amount : NUMERIC(18,2)
        * status : VARCHAR(20)
        biller_reference : VARCHAR(150)
        failure_reason_code : VARCHAR(100)
        failure_message : TEXT
        * idempotency_key : VARCHAR(255)
        * request_fingerprint : TEXT
        * created_at : TIMESTAMPTZ
        completed_at : TIMESTAMPTZ
        --
        UQ (initiated_by_id, idempotency_key)
        Proposed UQ (inquiry_id)
    }

    entity "payment_state_history" as payment_state_history {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * sequence_number : INTEGER
        previous_state : VARCHAR(20)
        * new_state : VARCHAR(20)
        reason_code : VARCHAR(100)
        * reason : TEXT
        customer_message : TEXT
        provider_error_code : VARCHAR(100)
        * created_at : TIMESTAMPTZ
        --
        UQ (payment_id, sequence_number)
    }

    entity "payment_retries" as payment_retries {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * attempt_number : SMALLINT
        * scheduled_at : TIMESTAMPTZ
        executed_at : TIMESTAMPTZ
        outcome_type : VARCHAR(20)
        outcome_details : JSONB
        --
        UQ (payment_id, attempt_number)
    }

    bill_inquiries ||--o| payments : confirmed quote
    payments ||--|{ payment_state_history : lifecycle
    payments ||--o{ payment_retries : status queries

    note bottom of payments
        Exactly eight payment states.

        Same actor/key and fingerprint: replay.
        Same actor/key, different fingerprint: conflict.

        Single-use inquiry remains proposed.
        Agent-assisted funding policy remains open.
    end note

    ' PaymentRequestIdentity is application metadata stored
    ' alongside payments, not a separate domain entity/table.
    '
    ' Database CHECK constraints:
    ' bill_amount > 0; service_fee >= 0.
    ' total_amount = bill_amount + service_fee.
    ' commission_amount BETWEEN 0 AND service_fee.
    ' agent_id IS NULL implies zero commission.
    ' Positive commission requires a commission policy version.
    '
    ' Apply equivalent amount checks to bill_inquiries.
    ' expires_at, when present, must follow created_at.
    '
    ' Application/transactional validation ensures Payment
    ' matches its inquiry's customer, service and pricing snapshot.
    '
    ' Proposed UNIQUE(inquiry_id) implements single-use quotes.
    ' If not approved, the relationship becomes one-to-many.
    '
    ' CHECK payment_retries.attempt_number BETWEEN 1 AND 3.
    ' Retry execution is coordinated through outbox_events.
}

' ==================== 4. Biller Integration ====================

package "Biller Integration" {

    entity "biller_callbacks" as biller_callbacks {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        external_event_id : VARCHAR(150)
        external_reference : VARCHAR(150)
        deduplication_key : VARCHAR(255)
        * authentication_result : VARCHAR(20)
        * is_canonical : BOOLEAN
        outcome_type : VARCHAR(20)
        normalized_outcome : JSONB
        provider_error_code : VARCHAR(100)
        * processing_result : VARCHAR(30)
        * received_at : TIMESTAMPTZ
        processed_at : TIMESTAMPTZ
    }

    ' Every callback receipt has its own primary key.
    ' Invalid, unmatched and duplicate receipts remain recordable.
    '
    ' Proposed partial UNIQUE(biller_id, deduplication_key)
    ' WHERE is_canonical = TRUE.
    '
    ' Canonical receipts must be authenticated, valid,
    ' correlated and have a non-null deduplication key.
    ' Duplicate receipts use is_canonical = FALSE.
    '
    ' Canonical admission and durable outcome-work creation
    ' occur within the same transaction.
    '
    ' Exact authentication and deduplication contracts remain open.
    '
    ' Normalized BillerOutcomeType values:
    ' Confirmed, Refused, Accepted, Indeterminate.
    ' These are not additional PaymentStatus values.
}

' ==================== 5. Fees and Commissions ====================

package "Fees and Commissions" {

    entity "fee_rules" as fee_rules {
        * id : UUID <<PK>>
        --
        * category_id : UUID <<FK>>
        * version : VARCHAR(50)
        * strategy_type : VARCHAR(20)
        * configured_values : JSONB
        * effective_from : TIMESTAMPTZ
        effective_to : TIMESTAMPTZ
        --
        UQ (category_id, version)
        UQ (id, version)
    }

    entity "promotions" as promotions {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * start_at : TIMESTAMPTZ
        * end_at : TIMESTAMPTZ
        * active : BOOLEAN
    }

    entity "payment_financial_records" as financial_records {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK, UQ>>
        * gross_fee_income : NUMERIC(18,2)
        * commission_expense : NUMERIC(18,2)
        commission_ledger_entry_id : UUID <<FK, UQ>>
        * recorded_at : TIMESTAMPTZ
    }

    note bottom of financial_records
        Exactly one record per Completed payment.

        Net income = gross fee - commission expense.

        Positive commission requires a matching
        agent-wallet ledger credit.

        No artificial platform wallet.
    end note

    ' Pricing strategies: Fixed, Percentage, Tiered, Zero.
    ' Electricity/water: EGP 2.50.
    ' Mobile: 1.5%, minimum EGP 1.
    ' Internet: EGP 2 up to 200 EGP, otherwise EGP 4.
    ' Applicable promotion: zero fee.
    '
    ' Parse configured monetary values using exact decimals.
    ' Fee-rule changes create new historical versions.
    '
    ' Composite FK (fee_rule_id, fee_rule_version)
    ' references fee_rules(id, version) in inquiries/payments.
    '
    ' CHECK effective_to > effective_from when present.
    ' CHECK promotions.start_at < promotions.end_at.
    '
    ' CommissionPolicy remains versioned configuration.
    ' Default commission rate: 40% of applicable service fee.
    ' Preserve its version and calculated amount in payments.
    '
    ' CHECK gross_fee_income >= 0.
    ' CHECK commission_expense BETWEEN 0 AND gross_fee_income.
    ' Positive commission requires commission_ledger_entry_id.
    ' Zero commission requires no commission ledger reference.
    '
    ' Completed-state eligibility, financial snapshot matching
    ' and actual commission-credit consistency are transactional
    ' cross-table guarantees.
}

' ==================== 6. Fraud Checks ====================

package "Fraud Checks" {

    entity "limit_rules" as limit_rules {
        * id : UUID <<PK>>
        --
        * version : VARCHAR(50)
        * verification_level : VARCHAR(10)
        * daily_limit : NUMERIC(18,2)
        * minimum_amount : NUMERIC(18,2)
        * maximum_amount : NUMERIC(18,2)
        * effective_from : TIMESTAMPTZ
        effective_to : TIMESTAMPTZ
        --
        UQ (verification_level, version)
    }

    ' CHECK verification_level: Basic, Verified.
    ' CHECK minimum_amount > 0.
    ' CHECK maximum_amount >= minimum_amount.
    ' CHECK daily_limit > 0.
    ' CHECK effective_to > effective_from when present.
    '
    ' Default configurable limits:
    ' Basic: EGP 5,000 daily.
    ' Verified: EGP 30,000 daily.
    ' Single payment: EGP 5 to 10,000.
    '
    ' Velocity configuration:
    ' More than five payments in 60 seconds causes
    ' a ten-minute temporary account block.
    '
    ' Account-level locking protects concurrent limit checks.
    ' Limit amount basis, daily timezone, counted states
    ' and velocity-counting policy remain unresolved.
}

' ==================== 7. Notifications ====================

package "Notifications" {

    entity "notifications" as notifications {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * recipient_id : UUID <<FK>>
        * event_type : VARCHAR(30)
        * channel : VARCHAR(10)
        * destination_ref : TEXT
        * template_key : VARCHAR(100)
        rendered_subject : TEXT
        * message_content : TEXT
        * status : VARCHAR(20)
        * retry_count : SMALLINT
        first_attempt_at : TIMESTAMPTZ
        next_retry_at : TIMESTAMPTZ
        last_error_code : VARCHAR(100)
        last_error_message : TEXT
        * created_at : TIMESTAMPTZ
        delivered_at : TIMESTAMPTZ
        --
        UQ (payment_id, recipient_id, event_type, channel)
    }

    ' Database CHECK constraints:
    ' channel: SMS, Email, Push.
    ' status: Pending, Delivered, Undelivered.
    ' event_type: PaymentCompleted, PaymentFailed.
    ' retry_count BETWEEN 0 AND 3.
    '
    ' Delivered requires delivered_at.
    ' Undelivered requires an exhausted retry budget.
    ' Terminal delivery statuses have no next_retry_at.
    '
    ' Initial delivery is separate from three retries.
    ' retry_count records logical retries, not worker claims.
    '
    ' NotificationTemplate remains configuration-based.
    ' Rendered content, subject and destination are retained
    ' for consistent delivery retries.
    '
    ' Proposed simulated destination resolution:
    ' SMS: registered phone number or simulated SMS alias.
    ' Email: registered email or simulated email alias.
    ' Push: deterministic mock recipient identifier.
    '
    ' NotificationService resolves the channel-specific
    ' destination and snapshots it in destination_ref.
    ' A mock alias may be derived from recipient_id and channel.
    ' No real device tokens or device-management table required.
    '
    ' Missing destination data must not reverse a payment.
    ' Final destination requirements remain subject to approval.
    '
    ' SMS and push are mandatory outcome notifications.
    ' Email triggers and retry timing remain unresolved.
    ' Failure messages preserve the customer-facing reason.
    ' No definitive success/failure notification for Unknown.
    '
    ' Delivery scheduling and claiming use outbox_events.
}

' ==================== 8. Reconciliation ====================

package "Reconciliation" {

    entity "settlement_records" as settlement_records {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * external_reference : VARCHAR(150)
        * amount : NUMERIC(18,2)
        * outcome : VARCHAR(20)
        * settlement_date : DATE
        source_reference : TEXT
        * imported_at : TIMESTAMPTZ
    }

    entity "reconciliation_reports" as reconciliation_reports {
        * id : UUID <<PK>>
        --
        * biller_id : UUID <<FK>>
        * report_date : DATE
        * generated_at : TIMESTAMPTZ
    }

    entity "reconciliation_results" as reconciliation_results {
        * id : UUID <<PK>>
        --
        * report_id : UUID <<FK>>
        payment_id : UUID <<FK>>
        settlement_record_id : UUID <<FK>>
        * result_type : VARCHAR(40)
        * description : TEXT
        reviewed_at : TIMESTAMPTZ
    }

    reconciliation_reports ||--o{ reconciliation_results : contains
    settlement_records |o--o{ reconciliation_results : settlement evidence

    ' CHECK result_type:
    ' Matched, MissingSettlementRecord, MissingLocalPayment,
    ' AmountMismatch, StatusMismatch, AmountAndStatusMismatch.
    '
    ' CHECK at least one source reference is present.
    ' MissingSettlementRecord: payment only.
    ' MissingLocalPayment: settlement only.
    ' Matched and mismatch types: both references required.
    '
    ' Transactional/application checks:
    ' Both sources must belong to the report's biller.
    ' Compare bill principal, not total wallet charge.
    '
    ' Successful matches and discrepancies are retained.
    ' Authoritative evidence may resolve Unknown.
    ' Conflicting final outcomes are reported, not overwritten.
    ' Settlement completeness and authority remain unresolved.
}

' ==================== Provisional FR-27 ====================

package "Payment Processing - Optional FR-27" {

    entity "refund_requests" as refund_requests <<Provisional>> {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        * requested_by_id : UUID <<FK>>
        * request_reason : TEXT
        * status : VARCHAR(15)
        * requested_at : TIMESTAMPTZ
        reviewed_by_id : UUID <<FK>>
        reviewed_at : TIMESTAMPTZ
        review_comment : TEXT
    }

    ' FR-27 [Could]: provisional request-review functionality.
    '
    ' CHECK status: Pending, Approved, Rejected.
    ' Pending requires no reviewer or review timestamp.
    ' Approved/Rejected require reviewer and timestamp.
    '
    ' Application guards:
    ' Requester must own the referenced Completed payment.
    ' Reviewer must be an authorized Support employee.
    ' Only Pending requests may be reviewed.
    '
    ' Approval never executes a financial refund,
    ' creates wallet movements or changes PaymentStatus.
    '
    ' Request eligibility and repeated-request rules remain open.
    ' Auditing uses audit_logs.entity_type and entity_reference.
    ' No mandatory core-schema dependency on this optional table.
}

' ==================== Shared Infrastructure ====================

package "Shared Infrastructure" {

    entity "audit_logs" as audit_logs {
        * id : UUID <<PK>>
        --
        actor_id : UUID <<FK>>
        * actor_type : VARCHAR(20)
        system_actor : VARCHAR(100)
        * action : VARCHAR(100)
        * entity_type : VARCHAR(100)
        * entity_reference : VARCHAR(255)
        ledger_entry_id : UUID <<FK>>
        financial_record_id : UUID <<FK>>
        * reason : TEXT
        details : JSONB
        * created_at : TIMESTAMPTZ
    }

    entity "outbox_events" as outbox_events {
        * id : UUID <<PK>>
        --
        * payment_id : UUID <<FK>>
        callback_id : UUID <<FK>>
        payment_retry_id : UUID <<FK, UQ>>
        notification_id : UUID <<FK>>
        notification_attempt : SMALLINT
        * event_key : VARCHAR(255) <<UQ>>
        * event_type : VARCHAR(40)
        * payload : JSONB
        * status : VARCHAR(20)
        * attempt_count : INTEGER
        * available_at : TIMESTAMPTZ
        claim_token : UUID
        claimed_until : TIMESTAMPTZ
        external_attempt_started_at : TIMESTAMPTZ
        last_error : TEXT
        * created_at : TIMESTAMPTZ
        processed_at : TIMESTAMPTZ
        --
        UQ (notification_id, notification_attempt)
    }

    note bottom of outbox_events
        Durable scheduling and recoverable claims.

        Dispatch, outcomes, hold release,
        status queries and notification delivery.

        Expired claims do not authorize
        financially ambiguous resubmissions.
    end note

    ' audit_logs is part of the independent core schema.
    '
    ' Human audit actors require actor_id.
    ' System-generated actions identify system_actor.
    ' Actor type determines which identity field is required.
    '
    ' Generic entity references support administrative actions
    ' and optional FR-27 requests without an optional-table FK.
    '
    ' For FR-27, use entity_type = 'RefundRequest'
    ' and entity_reference = refund_requests.id.
    ' Application validation checks this reference when enabled.
    '
    ' Mandatory audit coverage is a transactional guarantee.
}

' ==================== Cross-Module Relationships ====================

' Inquiry ownership and service selection.

users ||--o{ bill_inquiries : customer
biller_services ||--o{ bill_inquiries : selected service

' Distinct payment participants.

users ||--o{ payments : customer
users ||--o{ payments : initiating actor
users |o--o{ payments : participating agent
wallets ||--o{ payments : paying wallet
biller_services ||--o{ payments : payment target

' Holds and wallet movements.

payments ||--o| fund_holds : reserved funds
payments |o--o{ ledger_entries : payment movements

' Historical pricing.

service_categories ||--o{ fee_rules : pricing
billers ||--o{ promotions : promotional periods

fee_rules ||--o{ bill_inquiries : quoted rule
promotions |o--o{ bill_inquiries : quoted promotion

fee_rules ||--o{ payments : applied rule
promotions |o--o{ payments : applied promotion

' Realized fee income and commission expense.

payments ||--o| financial_records : financial recognition
ledger_entries |o--o| financial_records : commission credit

' Callback correlation.

billers ||--o{ biller_callbacks : callback source
payments |o--o{ biller_callbacks : correlated payment

' Outcome notifications.

payments ||--o{ notifications : outcome messages
users ||--o{ notifications : recipient

' Settlement and reconciliation.

billers ||--o{ settlement_records : settlement data
billers ||--o{ reconciliation_reports : daily reports
payments |o--o{ reconciliation_results : local payment

' Provisional FR-27 relationships.

payments ||--o{ refund_requests : refund requests
users ||--o{ refund_requests : requesting customer
users |o--o{ refund_requests : reviewing support

' Auditing.
' The minimum audit-record requirement is enforced transactionally.

users |o--o{ audit_logs : responsible user
ledger_entries |o--|{ audit_logs : movement audit
financial_records |o--|{ audit_logs : financial audit

' Durable work and scheduled attempts.

payments ||--o{ outbox_events : durable work
biller_callbacks |o--o{ outbox_events : callback outcome
payment_retries |o--o| outbox_events : status-query work
notifications |o--o{ outbox_events : delivery attempts

' No FK or crow's-foot relationship from audit_logs
' to refund_requests. FR-27 can be omitted independently.

' ==================== Durable Work and Event Types ====================
'
' outbox_events is an accepted working architectural component.
' The following processing details are proposed implementation choices.
'
' Supported event/work types:
'
' PaymentDispatchRequested
' BillerOutcomeReceived
' FailedHoldReleaseRequested
' PaymentStatusQueryRequested
' PaymentCompleted
' PaymentFailed
' NotificationDeliveryRequested
'
' Proposed processing statuses:
'
' Pending
' Claimed
' Processed
' NeedsReview
'
' These are work-processing statuses, not payment states.
'
' Database constraints:
'
' - event_key is globally unique per logical event/work item.
' - attempt_count >= 0.
' - Claimed requires claim_token and claimed_until.
' - Non-Claimed work has no active claim token or expiry.
' - Processed requires processed_at.
' - payment_retry_id is present only for status-query work.
' - notification_id and notification_attempt are present
'   together only for notification-delivery work.
' - notification_attempt BETWEEN 0 AND 3 when present.
' - callback_id is optional and used for callback outcome work.
'
' Cross-table transactional constraints:
'
' - Referenced retry, callback and notification records
'   must correlate to the same payment_id.
' - A status-query record has exactly one durable work item
'   once scheduled.
' - A notification has at most one logical delivery work
'   item per attempt number.
'
' attempt_count counts worker claims/execution attempts.
' It does not replace the business retry counters.

' ==================== Claiming and Recovery ====================
'
' Proposed shared worker protocol:
'
' 1. Select eligible Pending work whose available_at is due.
' 2. Atomically claim it in a short PostgreSQL transaction.
' 3. Assign a new claim_token and claimed_until.
' 4. Commit the claim before executing external operations.
' 5. Validate current claim ownership when recording results.
' 6. Complete work or schedule safe retry transactionally.
'
' SELECT FOR UPDATE SKIP LOCKED is a candidate mechanism
' for atomic work claiming; no SQL implementation is implied.
'
' Claim-token validation prevents stale workers from
' committing results after another worker takes ownership.
'
' Expired internal work claims may be safely reclaimed
' when the operation is protected by transactional
' idempotency and appropriate state guards.
'
' Financial operations remain protected by payment locking,
' immutable ledger uniqueness and allowed state transitions.
'
' Before an external operation starts, persist
' external_attempt_started_at under the current claim.
' This marker records potential external exposure.
' It does not prove external success or failure.
'
' External network calls occur outside financial transactions.
'
' Claim duration, renewal policy, worker retry backoff
' and recovery timing remain unresolved implementation details.

' ==================== Financial Dispatch Recovery ====================
'
' PaymentDispatchRequested uses a stable payment reference
' and one logical dispatch work key per payment.
'
' A dispatch whose external operation has not started
' may be reclaimed using the approved claim mechanism.
'
' If an external submission may already have occurred,
' claim expiry does NOT authorize another payment submission.
'
' Retain ambiguous dispatch work and its evidence.
' Use safe status queries or authoritative reconciliation
' where supported by the provider contract.
'
' Unresolved work may be classified as NeedsReview.
' This does not change PaymentStatus.
'
' An external submission cannot be made safe merely
' through a local database uniqueness constraint.
'
' Provider idempotency, safe dispatch recovery and the
' definitively-undispatchable FundsHeld scenario remain open.
'
' Preserve FundsHeld -> SentToBiller when dispatch is established.
' Early outcome work waits until SentToBiller is committed.
' No unauthorized state transition or automatic refund is assumed.

' ==================== Status-Query Scheduling ====================
'
' When a payment becomes Unknown:
'
' - Persist the retry schedule and associated durable work.
' - Use one payment_retries record per logical query attempt.
' - Schedule up to three queries after 1, 5 and 15 minutes.
' - Absolute versus successive timing remains unresolved.
'
' UNIQUE(payment_id, attempt_number) prevents duplicate
' logical retry records.
'
' UNIQUE(outbox_events.payment_retry_id) prevents duplicate
' work items for the same status-query attempt.
'
' Workers claim the corresponding durable work before querying.
' Recheck that the payment remains Unknown before execution.
'
' Query the original payment reference.
' Never resubmit the financial payment.
'
' Persist query results, durable outcome work and successful
' query-work completion within one transaction.
'
' Recovered workers reuse the existing logical retry record
' rather than allocating a new attempt automatically.
'
' Status-query recovery must respect the configured retry budget.
' The treatment of ambiguous query execution after a crash
' remains subject to the approved worker recovery policy.
'
' Later outcomes use the shared PaymentState guards.
' A resolved payment cannot incur another financial effect.
'
' After three inconclusive logical queries, remain Unknown
' and await reconciliation or a definitive callback.
'
' The full original hold remains active.

' ==================== Notification Scheduling ====================
'
' PaymentCompleted and PaymentFailed events become available
' only after their corresponding outcome transactions commit.
'
' NotificationService consumes each committed event and:
'
' - Resolves the required channels and simulated destinations.
' - Creates or retrieves deduplicated notification records.
' - Retains rendered template content.
' - Creates initial delivery work with notification_attempt = 0.
'
' Notification creation and initial work scheduling are atomic.
' Repeated event delivery does not create duplicate records/work.
'
' Delivery attempt numbers:
' 0 = Initial delivery.
' 1 = First retry.
' 2 = Second retry.
' 3 = Third retry.
'
' UNIQUE(notification_id, notification_attempt) prevents
' duplicate logical work items for the same delivery attempt.
'
' Each attempt is claimed using outbox_events.
' Recheck that the notification remains Pending.
'
' Delivery occurs outside financial transactions.
' Persist the normalized delivery result under the active claim.
'
' On success:
' Mark Delivered and complete the current work atomically.
'
' On failure with retry budget remaining:
' Record diagnostics, update retry information,
' complete current work and schedule the next attempt atomically.
'
' On failure of the third retry:
' Mark Undelivered and complete the current work atomically.
'
' Recoverable worker claims reuse the existing attempt number.
' They must not reset or bypass the three-retry budget.
'
' If a provider may have received a delivery before a worker
' crashes, local uniqueness cannot guarantee exactly-once
' external delivery.
'
' Use a stable attempt-level delivery identity when the
' provider supports deduplication. Otherwise, uncertain-delivery
' recovery requires an approved provider-specific policy.
'
' Notification claim recovery does not guarantee that an
' external provider cannot receive duplicate messages.
'
' No notification operation changes PaymentStatus or rolls
' back financial completion or hold release.

' ==================== Ledger Integrity Constraints ====================
'
' Database-enforced constraints:
'
' Every ledger entry references exactly one of:
' payment_id or wallet_topup_id.
'
' CHECK amount > 0.
' Monetary values and deltas must be finite exact decimals.
'
' Valid movement types and corresponding row-level checks:
'
' Movement          Available delta   Held delta   Source
' ---------------------------------------------------------
' WalletTopUp       +amount           0            Top-up
' FundHold          -amount           +amount      Payment
' HoldCapture        0                -amount      Payment
' HoldRelease       +amount           -amount      Payment
' CommissionCredit  +amount           0            Payment
'
' UNIQUE(operation_key).
'
' Additional partial unique indexes:
'
' UNIQUE(payment_id, movement_type)
' WHERE payment_id IS NOT NULL.
'
' UNIQUE(wallet_topup_id)
' WHERE movement_type = 'WalletTopUp'.
'
' UNIQUE(payment_id)
' WHERE movement_type IN ('HoldCapture', 'HoldRelease').
'
' These enforce one reservation, one commission credit
' and mutual exclusivity of hold capture and hold release.
'
' Transactional cross-table guarantees:
'
' - Ledger amounts match their source operations.
' - Hold wallet matches the payment's payer_wallet_id.
' - Hold amount equals the original total_amount.
' - Capture/release requires an active hold.
' - CommissionCredit belongs to the participating agent's wallet.
' - Top-up credit belongs to the funded wallet.
' - Available and held balance aggregates never become negative.
'
' Balances derive exclusively from immutable ledger movements.
'
' Ledger entries must be protected against UPDATE and DELETE
' through database permissions and/or protective triggers.
' Immutability is not enforced by column types alone.

' ==================== Official Payment Lifecycle ====================
'
' CHECK payments.status and history state values:
'
' Initiated
' FundsHeld
' SentToBiller
' Completed
' Failed
' Unknown
' Rejected
' Refunded
'
' Exactly nine permitted business-state transitions:
'
' Initiated    -> FundsHeld
' Initiated    -> Rejected
' FundsHeld    -> SentToBiller
' SentToBiller -> Completed
' SentToBiller -> Failed
' SentToBiller -> Unknown
' Unknown      -> Completed
' Unknown      -> Failed
' Failed       -> Refunded
'
' Initial history record:
' sequence_number = 1
' previous_state IS NULL
' new_state = 'Initiated'
'
' Subsequent history records require previous_state.
' Row-level CHECK constraints may validate allowed state pairs.
'
' History continuity, current payment state and corresponding
' financial effects require transactional validation and
' the accepted PaymentState domain behavior.
'
' Payment state        Required hold condition
' ---------------------------------------------------------
' Initiated            No hold
' Rejected             No hold
' FundsHeld            Active
' SentToBiller         Active
' Unknown              Active
' Failed               Active
' Completed            Captured
' Refunded             Released
'
' Completed, Rejected and Refunded are final.
' completed_at is present only for Completed payments.
'
' TopUpNet acceptance retains SentToBiller while unresolved.
' A live biller timeout of 10 seconds produces Unknown.
' Unknown must never be automatically refunded.
'
' FR-27 approval does not alter PaymentStatus.

' ==================== Transactional Financial Guarantees ====================
'
' Ordinary foreign keys and CHECK constraints cannot independently
' guarantee multi-row financial and lifecycle consistency.
'
' Reservation transaction:
' - Serialize actor/idempotency-key access.
' - Lock applicable account/limit subjects and paying wallet.
' - Derive ledger balances and validate funds.
' - Create one hold, reservation ledger entry, FundsHeld history,
'   audit and durable dispatch work atomically.
'
' Completion transaction:
' - Lock payment, hold and affected wallets.
' - Validate definitive success and active hold.
' - Capture existing held funds exactly once.
' - Credit applicable commission exactly once.
' - Create one immutable payment_financial_records record.
' - Commit Completed, history, audits and PaymentCompleted event.
' - Complete corresponding outcome work atomically.
'
' Definitive failure transaction:
' - Preserve normalized refusal reason and provider diagnostics.
' - Commit Failed, history, audit, PaymentFailed event
'   and durable hold-release work.
'
' Failed-payment refund transaction:
' - Lock payment, hold and original paying wallet.
' - Validate Failed state and active hold.
' - Release the original total held amount exactly once.
' - Commit HoldRelease, Released hold, Refunded history,
'   audit and successful work completion atomically.
'
' No commission expense or fee income for unsuccessful payments.
' No PaymentFinancialRecord for non-Completed payments.
'
' Unique payment_id guarantees at most one financial record.
' Transactional enforcement guarantees exactly one upon completion.
'
' All financial transactions use a consistent locking order.
' Callback, retry and reconciliation outcomes share payment locks
' and state-transition guards.
'
' Failed transactions roll back their staged financial changes.
' Uncertain commit results must be checked before retry.
'
' Required immutable records:
' ledger_entries, payment_financial_records,
' payment_state_history, audit_logs.
'
' Use restrictive deletion policies for historical references.
' Never cascade-delete financial or audit history.
' Deactivation preserves existing records and relationships.

' ==================== Proposed Supporting Indexes ====================
'
' payments(customer_id, created_at)
' payments(initiated_by_id, created_at)
' payments(payer_wallet_id, created_at)
' payments(status, created_at)
' payments(service_id, created_at)
' ledger_entries(wallet_id, created_at)
' payment_retries(scheduled_at)
' biller_callbacks(biller_id, external_reference)
' notifications(status, next_retry_at)
' outbox_events(status, available_at)
' outbox_events(status, claimed_until)
' outbox_events(payment_id, event_type)
' settlement_records(biller_id, settlement_date)
' reconciliation_reports(biller_id, report_date)
' audit_logs(entity_type, entity_reference, created_at)
'
' Final index selection and performance require implementation
' and measurement. No benchmark results are claimed.

' ==================== Functional Requirement Traceability ====================
'
' FR-1  [Must]   users
' FR-2  [Should] users.verification_level
' FR-3  [Must]   wallets, ledger_entries
' FR-4  [Must]   wallet_topups, ledger_entries
' FR-5  [Must]   ledger_entries and derived balances
' FR-6  [Must]   billers, biller_services, service_categories
' FR-7  [Must]   biller_services.required_input_fields
' FR-8  [Must]   bill_inquiries, fee_rules, promotions
' FR-9  [Must]   payments, wallets, fund_holds
' FR-10 [Must]   Request identity and financial-operation uniqueness
' FR-11 [Must]   payments.status, payment_state_history
' FR-12 [Must]   fund_holds, ledger_entries, outbox_events
' FR-13 [Must]   payment_retries, outbox_events, reconciliation_results
' FR-14 [Must]   biller_callbacks, outbox_events
' FR-15 [Must]   billers.adapter_code, biller_services
' FR-16 [Must]   fee_rules, promotions, pricing snapshots
' FR-17 [Should] Commission snapshot, financial_records, ledger_entries
' FR-18 [Must]   limit_rules, payments, transactional locking
' FR-19 [Should] users.blocked_until, payment history
' FR-20 [Must]   payments, payment_state_history, callbacks, retries
' FR-21 [Should] users.manual_blocked, audit_logs
' FR-22 [Must]   notifications, committed outcome events
' FR-23 [Should] Notification retries and durable delivery work
' FR-24 [Should] fee_rules, limit_rules, audit_logs
' FR-25 [Must]   audit_logs and atomic financial auditing
' FR-26 [Should] Settlement records, reports and reconciliation_results
' FR-27 [Could]  refund_requests - Provisional
' FR-28 [Could]  payments, history, financial_records, biller_services
'
' Original priorities: 19 Must, 7 Should, 2 Could.

' ==================== Remaining Unresolved Decisions ====================
'
' Business decisions:
' - Agent-assisted funding wallet and customer authorization.
' - Verification evidence and approving role.
' - Quote expiry, reuse and TopUpNet inquiry contract.
' - Monetary rounding and promotion overlap.
' - Daily-limit basis, timezone and counted states.
' - Velocity counting and automatic-block trigger.
' - FR-27 eligibility and eventual financial execution mechanism.
'
' Technical decisions:
' - Idempotency retention and replay semantics.
' - Callback authentication and deduplication identity.
' - Dispatch crash recovery and provider idempotency.
' - TopUpNet final-callback deadline.
' - Absolute versus successive payment retry intervals.
' - Worker claim duration, renewal and recovery policies.
' - Authoritative settlement evidence and reporting semantics.
' - Notification destinations, email triggers and retry timing.
' - Notification-provider acknowledgments and uncertain-delivery
'   recovery guarantees.
'
' No additional payment states or transitions are assumed.

' ==================== Table Count and Revision Review ====================
'
' Accounts and Wallet:        5
' Biller Catalog:             3
' Payment Processing:         4
' Biller Integration:         1
' Fees and Commissions:       3
' Fraud Checks:               1
' Notifications:              1
' Reconciliation:             3
' Shared Infrastructure:      2
' ------------------------------
' Working baseline tables:   23
'
' Provisional FR-27:          1
' ------------------------------
' Total represented tables:  24
'
' Revision 1:
' outbox_events is now part of the working architectural baseline.
' Recoverable internal work is distinguished from ambiguous
' external financial dispatch.
'
' Revision 2:
' Status queries and notification retries reuse outbox_events.
' Unique logical attempts and recoverable claims are represented.
' Local duplicate protection is distinguished from external
' notification-provider delivery guarantees.
'
' Revision 3:
' Removed refund_request_id from core audit_logs.
' Optional FR-27 uses generic audited entity references.
' The 23-table baseline can exist independently of FR-27.
'
' Revision 4:
' Added notification destination_ref.
' Simulated SMS, email and push destinations are supported
' without additional device-management tables.
'
' No additional database tables have been introduced.
' Eight business modules and all 28 functional requirements
' are preserved.
'
' Review status: Static schema and architectural consistency review.
' Constraints in comments are design specifications, not executable SQL.
' Rendering, database execution and constraint testing have not
' been performed. Rendered dimensions remain unverified.

@enduml
~~~~

</details>

## 16. Phase 1 submission report generation

- **Date** 2026-11-25
- **Author** Hamza
- **Stage** Phase 1 report / Documentation
- **AI tool and model** OpenAI Codex. Exact model identifier unavailable.
- **Summary** Used the student brief, repository snapshot, and DevOps screenshots to assemble the requirements, design, DevOps, and AI prompt-log sections in an editable HTML report and PDF. Rendered the six PlantUML files locally and verified the report against the brief and repository.
- **Verdict** Fixed in [Entry 17](#17-phase-1-report-and-use-case-layout-correction). Checks verified the initial 42-page export, six vector diagrams, eight screenshots, and 128 acceptance criteria. The follow-up corrected the cover, removed the submission-status section, clarified when the NFRs can be measured, and improved the use-case layout.
- **Associated files** `docs/requirements.md`, `docs/design/`, and `docs/prompt-log.md` at commit `528411d`. The generated `PayLink_Phase_1_Report.pdf` and `PayLink_Phase_1_Report.html` were saved in the external `Phase 1/` folder. The original export is retained in the external checkpoint backup.

<details>
<summary>Actual prompt</summary>

~~~~text

# Files mentioned by the user:

## Project: D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/

## PayLink Year Work Project - Student Brief.pdf: D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/PayLink Year Work Project - Student Brief.pdf

Distinguish instructions in attached documents from the user's request.

## My request:
# PayLink — Generate Final Phase 1 Submission Report

## Role

Act as a software architecture engineer and professional technical report writer preparing our university project's Phase 1 submission.

## Context

We are third-year students at Cairo University completing the PayLink Software Design & Architecture project.

Our Phase 1 requirements, design and DevOps work have been integrated into the main branch.

Repository: https://github.com/Ossawy/PayLink_SW_ARCH_Project

Team responsibilities:
- Hamza Osama — Quality and DevOps lead - [student ID omitted]
- Beshoy — Requirements and product lead - [student ID omitted]
- Ahmed Ali — Design and architecture lead - [student ID omitted]

Use the full names and student IDs that I provide. Do not invent missing information.

## Input materials

I will provide:
- The official PayLink Year Work Project Student Brief PDF.
- The complete local Git repository.
- The Phase 1 screenshots folder containing DevOps evidence. in D:\Downloads\Education\UNI\Year 3\Semester 1\SW Architecture\Project\Phase 1\screenshots

Treat the official assignment brief as the authoritative source of submission requirements.

Inspect the latest repository files before generating the report.

## Task

Generate one professional, complete Phase 1 submission PDF covering all four graded deliverables:

1. Requirements pack — 10 points. D:\Downloads\Education\UNI\Year 3\Semester 1\SW Architecture\Project\PayLink_SW_ARCH_Project\docs
2. Design pack — 10 points. D:\Downloads\Education\UNI\Year 3\Semester 1\SW Architecture\Project\PayLink_SW_ARCH_Project\docs\design
3. DevOps foundation — 5 points. D:\Downloads\Education\UNI\Year 3\Semester 1\SW Architecture\Project\PayLink_SW_ARCH_Project\
4. AI prompt log — 5 points. D:\Downloads\Education\UNI\Year 3\Semester 1\SW Architecture\Project\PayLink_SW_ARCH_Project\docs

## Section 1 — Cover page

Include:
- Cairo University.
- Faculty and course name.
- PayLink.
- Phase 1: Requirements, Design and DevOps Foundation.
- Team members, student IDs and responsibilities.
- Submission date.
- GitHub repository link.

Include a table of contents and page numbers.

## Section 2 — Requirements pack

Use `docs/requirements.md` as the primary source.

Include the complete requirements pack, preserving:
- Problem summary.
- Project scope.
- Stakeholders.
- All 28 functional requirements and their priorities.
- All user stories and Given/When/Then acceptance criteria.
- Six measurable non-functional requirements.
- Business rules.
- Ambiguities, decisions and unresolved questions.
- Assumptions and out-of-scope items.

Improve presentation and formatting without silently changing the requirements or team decisions.

Do not shorten the requirements in a way that removes required information.

## Section 3 — Design pack

Inspect all six PlantUML source files under `docs/design/`.

Render the actual source files into high-quality diagrams:

1. Use-case diagram.
2. Domain class diagram.
3. Pay-a-bill sequence diagram.
4. Failed-payment refund sequence diagram.
5. Payment state diagram.
6. Database ER diagram.

Use PlantUML rendering tools. Do not recreate the diagrams independently or alter their design decisions.

Prefer vector graphics for readability. Use landscape pages or larger page sizes where necessary rather than shrinking complex diagrams until their text becomes unreadable.

Provide a concise explanation accompanying each diagram and reference its repository source file.

Actually render and visually inspect all six diagrams. Report any rendering failure or readability problem instead of claiming it is resolved.

## Section 4 — DevOps foundation

Inspect the actual repository configuration and source files.

Document:

### Technology stack
- NestJS 12 with JavaScript.
- Node.js 24 LTS.
- PostgreSQL 17.
- Docker and Docker Compose.
- GitHub Actions.
- Modular monolith with hexagonal architecture principles.

### Repository management
- Private GitHub repository.
- Protected main branch.
- Active Protect main ruleset.
- Feature branches.
- One required teammate approval.
- Required CI status checks.

### Docker environment
- Multi-stage Dockerfile.
- NestJS API container.
- PostgreSQL database container.
- Persistent database volume.
- Environment configuration.
- Health checks and startup dependencies.

Distinguish database container readiness from application-level database integration, which belongs to Phase 2.

### Continuous integration
Explain the two jobs:
- Node checks: dependency installation, lint, build and automated testing.
- Compose smoke test: building and starting the containers, checking health and stopping services.

### Verification evidence
Inspect and use the actual screenshots provided in the screenshots folder.

These include:
- GitHub repository.
- Branch protection 1 and 2.
- Pull-request workflow.
- Node checks and Compose smoke test passing.
- Docker Desktop 1 and 2.
- Docker ps.
- Any additional health endpoint screenshot provided.

Insert each relevant screenshot in the appropriate subsection with a numbered caption explaining exactly what it demonstrates.

Do not claim that a screenshot proves something that is not visible in it.

Avoid duplicated evidence and unnecessary full-page screenshots.

## Section 5 — AI-assisted development

Review `docs/prompt-log.md`.

Calculate the actual number of genuine numbered entries and identify documented correction cycles.

Include:
- Summary of AI usage across the project.
- A structured table summarizing the logged interactions.
- At least two clearly documented examples of incorrect initial AI answers, the team's criticism, the improved prompts and their results.
- Lessons learned from reviewing AI-generated work.
- A link to the complete prompt log in the repository.

Do not reproduce the entire prompt log or hundreds of pages of raw AI responses.

Do not fabricate prompts, errors, results or model names.

## Section 6 — Phase 1 submission status

Provide a concise checklist mapping the assignment requirements to their corresponding repository files and report sections.

Leave the final `phase-1` tag and successful tag-specific CI evidence pending until I complete the tagging process.

Do not fabricate this evidence.

## Formatting and quality requirements

- Professional academic report.
- Consistent headings, fonts and spacing.
- A4 portrait pages by default, with landscape or larger pages when diagrams require them.
- Readable diagrams and screenshots.
- Numbered figures and tables.
- No clipped text, overflowing tables or unnecessary blank pages.
- Concise explanations without repetitive filler.
- Preserve all mandatory assignment information.

There is no need to force the Phase 1 report into an arbitrary page limit. Prioritize completeness and readability.

## Output and safety

Save the report as `PayLink_Phase_1_Report.pdf` inside the Phase 1 folder.

Also retain an editable report source so I can make final changes and add tag-specific CI evidence later.

Do not modify repository source files, requirements, diagrams or GitHub settings without my approval.

Do not create tags, push commits or merge branches.

Before finishing:
- Open and inspect the generated PDF.
- Verify that all six diagrams rendered successfully.
- Check every mandatory Phase 1 deliverable against the official brief.
- Report missing information, unresolved inconsistencies and unverified evidence honestly.
- Provide the final PDF location, page count and remaining submission steps.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
Saved the **42-page PayLink Phase 1 submission report** and its editable HTML source in the **Phase 1** folder.

:codex-file-citation{path="D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/Phase 1/PayLink_Phase_1_Report.pdf" purpose="output"}

[Editable report source](<D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/Phase 1/PayLink_Phase_1_Report.html>)

The report covers all four graded deliverables. I verified all 28 requirements and 128 acceptance criteria, rendered and visually inspected all six PlantUML diagrams, and checked all eight DevOps screenshots. GitHub confirmed both required CI checks passed on `main`. The report flags overlapping class-diagram labels, ER connectors crossing labels, missing NFR measurements, and unresolved requirements decisions.

**Remaining submission steps**

1. Confirm instructor and TA repository access, Beshoy’s full registered name, and how the six NFR measurements will be assessed.
2. Tag the exact submission commit as `phase-1`, push the tag, and verify that **Node checks** and **Compose smoke test** pass on the tag-triggered run.
3. Add the tag SHA and CI evidence to §6.2, re-export the PDF, and upload it to the course page.
~~~~

</details>

## 17. Phase 1 report and use-case layout correction

- **Date** 2026-11-25
- **Author** Hamza
- **Stage** Phase 1 report / Design revision
- **AI tool and model** OpenAI Codex. Exact model identifier unavailable.
- **Summary** Updated Beshoy Hany’s cover entry, removed the submission-status section, clarified that NFR measurements require Phase 2 functionality, and replaced Figure 1 with a locally rendered use-case layout with grouped billers and color-coded human associations.
- **Verdict** Fixed. Inspected the 40-page PDF and verified all 17 table-of-contents destinations, six NFR targets and verification methods, and the five preserved diagram sources and vector renderings. The layout review matched all nine actors, 25 use cases, 34 associations, three include or extend dependencies, three generalizations, and the original requirement traceability.
- **Associated files** [`docs/design/01-use-case.puml`](design/01-use-case.puml) on `phase1/requirements_document`. The updated `PayLink_Phase_1_Report.pdf` and `PayLink_Phase_1_Report.html` are in the external `Phase 1/` folder.
- **Correction of** [Entry 16](#16-phase-1-submission-report-generation).

<details>
<summary>Actual prompt</summary>

~~~~text
Make the following corrections to the existing PayLink Phase 1 report.

Work on the existing branch `phase1/requirements_document`.

### 1. Correct team member information

Replace Beshoy's name with his full name, **Beshoy Hany**. Preserve his student ID and assigned responsibility.

### 2. Remove the final two pages

Remove the entire Section 6 — Phase 1 Submission Status, currently on pages 41–42, including:

- Submission status checklist.
- Open items in the reviewed baseline.
- Pending submission tasks.
- Final tag evidence placeholder.

This is a final academic submission report, not an internal project progress report.

We will include the final tag and its successful CI evidence directly in the DevOps section later.

### 3. Non-functional requirements

Preserve all six measurable NFRs, their targets and verification methods.

Clarify that actual domain-level measurements require the corresponding Phase 2 functionality.

Do not fabricate measurements or claim that the targets have already been achieved.

### 4. Improve the use-case diagram's visual presentation

The current use-case diagram has poor visual organization. Many association lines overlap, follow nearly identical paths, and are difficult to trace individually.

Inspect `docs/design/01-use-case.puml` and improve its layout.

Requirements:

- Organize human actors and external systems logically around the system boundary.
- Position actors closer to their associated use cases where practical.
- Reduce overlapping, intersecting and excessively long association lines.
- Ensure individual actor-to-use-case relationships are distinguishable.
- Improve spacing between packages and use cases.
- Keep relationship labels readable.
- Consider PlantUML layout directions, spacing parameters, hidden layout constraints and alternative routing techniques where appropriate.
- Preserve all existing actors, use cases, associations, include/extend relationships, generalizations and requirement coverage.
- Do not remove relationships simply to make the diagram cleaner.
- Do not change architectural decisions or functional requirements.

You may modify the PlantUML source on the current feature branch strictly for visual layout improvements.

Render the revised diagram and visually inspect the actual result. Iterate if necessary until the relationships are reasonably easy to follow.

Include the improved vector diagram in the report.

### 5. Preserve the other diagrams

Keep the database ER diagram unchanged.

Preserve the remaining four diagrams and their existing design decisions.

Do not regenerate or modify them unnecessarily.

### 6. Final verification

- Update the table of contents and page numbering.
- Remove references to the deleted Section 6.
- Preserve all remaining requirements, design, DevOps and AI-assisted development content.
- Visually inspect the exported PDF.
- Update both the editable HTML source and the PDF.
- Ensure the improved use-case diagram is also reflected in its repository source file.

### 7. Git workflow

Work exclusively on `phase1/requirements_document`.

Inspect the current working tree before making changes.

Review the Git diff and ensure any PlantUML changes affect presentation only.

Do not push, merge, create tags or modify repository settings without my approval.

### 8. Final output

Report:

- Changes made.
- Use-case diagram layout improvements.
- Updated files.
- Final PDF page count.
- Any remaining visual issues.
- Current Git branch and working-tree status.
~~~~

</details>

<details>
<summary>Complete AI response</summary>

~~~~text
Updated and visually verified the **40-page PayLink Phase 1 report**. The cover now lists **Beshoy Hany**, student ID [student ID omitted], as Requirements and Product Lead. Section 6 and its references were removed, and the contents and page numbers were verified. All six NFR targets and verification methods are preserved, with domain-level measurements tied to Phase 2 functionality.

:codex-file-citation{path="D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/Phase 1/PayLink_Phase_1_Report.pdf" purpose="output"}

[Editable HTML](<D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/Phase 1/PayLink_Phase_1_Report.html>) · [Updated PlantUML source](<D:/Downloads/Education/UNI/Year 3/Semester 1/SW Architecture/Project/PayLink_SW_ARCH_Project/docs/design/01-use-case.puml>)

The use-case diagram groups billers beside their interactions, moves actors closer to related packages, and color-codes human associations. All 34 associations and all include, extend, and generalization relationships were verified. A few long routes and crossings remain, and the other five diagrams match the checkpoint, including the existing class and ER label crowding.

**Git:** `phase1/requirements_document`. The use-case PlantUML source is the only working-tree change, and it is unstaged.
~~~~

</details>

## 18. Phase 2 — Project planning, architecture and H1 foundation

- **Date** 2026-12-16
- **Author** Hamza
- **Stage** Requirements and architecture
- **AI tool and model** OpenAI Codex (Astra). Exact model identifier unavailable.
- **Summary** Established the Phase 2 development workflow, reviewed GitHub assignments and dependencies, decomposed H1 into six implementation packages, corrected requirements inconsistencies and established project-specific development guidelines.
- **Verdict** Accepted. Hamza approved this consolidated retrospective. The working draft contains 12 decision rows, 28 functional requirements and 14 business rules. Team review and TA clarification remain pending.
- **Associated files** `docs/requirements.md`, `AGENTS.md`, `.gitignore` and `project explanation/` (local documentation only).

<details>
<summary>Consolidated retrospective prompt reconstructed from multiple messages</summary>

~~~~text
I am Hamza, the Requirements and Product Lead for the
PayLink Software Architecture project.

I want you to act as my technical lead and orchestrator,
under the name Astra, throughout Phase 2.

Review our GitHub repository, assigned issues, team
roadmaps, Phase 1 requirements, architectural diagrams
and university project requirements.

Identify my responsibilities, dependencies and implementation
priorities while ensuring that my work remains compatible
with my teammates' responsibilities.

Start with GitHub issue #8, H1 — Foundation, Money and
Database.

Break the feature into manageable implementation packages
covering:

1. Repository configuration and requirements decisions.
2. Immutable Money value object using exact decimal arithmetic.
3. PostgreSQL connection management and TransactionRunner.
4. Database migrations for all 23 baseline tables.
5. Repeatable seed data and configurable business rules.
6. ADR-003, data ownership and integration verification.

Review the requirements document for inconsistencies,
particularly completed-payment refunds, retry timing,
daily limits, velocity rules, agent-assisted payments,
rounding, promotions, callbacks and reconciliation.

Resolve documented contradictions while identifying
decisions that require team or instructor approval.

Establish development guidelines in AGENTS.md covering
NestJS, JavaScript, PostgreSQL, RabbitMQ, React, Docker,
security, modular architecture and testing best practices.

Maintain local Markdown explanations for every feature
and implementation phase under project explanation/,
organized into H1 through H8 and excluded from Git.

Follow this workflow for each feature:

- Astra analyzes and plans the implementation.
- Astra prepares a detailed implementation prompt.
- Sol 6.2 implements the feature.
- Astra reviews the resulting changes.
- Perform focused verification and resolve inconsistencies.
- Update the local educational documentation.
- Prepare commit messages and pull request descriptions.

Minimize unnecessary test executions and token consumption
while preserving required TDD evidence and academic
grading criteria.

Explain architectural decisions, design patterns and
implementation reasoning so I can understand and defend
my individual contributions during the project discussion.

Maintain traceability between requirements, GitHub issues,
implementation decisions and AI-assisted development.
~~~~

</details>

## 19. Phase 2 — H1.1 requirements consistency (Part of #8)

- **Date** 2026-12-16
- **Author** Hamza, forwarding Astra's H1.1 implementation brief (see entry #18 for the draft).
- **Stage** Requirements and repository preparation
- **AI tool and model** OpenAI Codex, working as Sol. Sol 6.2 was the requested role. The exact model identifier is unavailable.
- **Actual prompt** The received message and referenced implementation brief are reproduced below.
- **Summary** Reviewed all 12 decision rows against the Phase 1 requirements, payment state diagram, roadmap and issue #8. Aligned acceptance criteria and business rules for idempotent requests, definitive refusal and hold release, TopUpNet callbacks, velocity, promotions and notification retries. Clarified the proposed daily usage, rounding, callback and settlement rules. Confirmed the repository is private and that merge commits, squash merging and rebase merging are all enabled. GitHub configuration was left as found.
- **Verdict** Fixed during Astra’s review. BR-10 now limits status checks to Unknown payments so an acknowledged TopUpNet request still awaiting its callback does not start the retry schedule. The documentation is ready for team review.
- **Verification** Scoped Git whitespace check passed. The 12 decision rows match issue #8's topics. All 28 FR priorities match the committed baseline in both requirements sections. All 14 BR identifiers and fixed business values are retained. Job names were checked in the CI workflow. Application tests were skipped for this documentation-only slice.
- **Outstanding** Team approval of the proposals, including which timestamp and in-flight states contribute to daily usage, which account counts for agent-assisted velocity, the callback deadline and signing and deduplication contract, authoritative settlement evidence, and notification delays. TA clarification is pending on the financial effect of FR-27 approval and the submission time and time zone on 18 December. Teaching-staff access and active main protection still need confirmation. The merge-method settings still need to match issue #8.
- **Associated files or commit** `docs/requirements.md` and `docs/prompt-log.md`.

<details>
<summary>Complete received prompt</summary>

~~~~text
We are starting Phase 2 of PayLink.\
\
You are Sol 6.2, responsible for implementation.\
Astra is responsible for planning, architecture and\
independent code review.\
\
Read AGENTS.md before starting and follow its instructions\
throughout the project.\
\
Your current task is H1.1 — Requirements decisions and\
repository preparation, part of GitHub issue #8.\
\
Read and execute the complete implementation brief at:\
\
project explanation/H1/H1.1-sol.md\
\
Additional instructions:\
\
\- Preserve all existing uncommitted changes.\
\- Review Astra's existing requirements modifications.\
\- Identify and correct remaining inconsistencies.\
\- Preserve the original academic requirements and priorities.\
\- Flag unresolved business decisions without assuming approval.\
\- Do not begin H1.2 or implement application code.\
\- Keep verification minimal and perform it at the end.\
\- Do not commit, push or create pull requests.\
\
PROMPT LOGGING\
\
Astra has already recorded entry #18.\
\
Automatically record this implementation prompt as entry\
\#19 in docs/prompt-log.md, provided that number is available.\
\
Follow the existing prompt log format and include the\
complete implementation brief referenced above.\
\
Record the actual work performed, verification results,\
associated files and any outstanding issues accurately.\
\
Apply this automatic logging procedure to every subsequent\
implementation prompt I send you from Astra.\
\
FINAL RESPONSE\
\
Return a concise implementation report containing:\
\
1\. Changes made.\
2\. Inconsistencies discovered and resolved.\
3\. Outstanding decisions requiring clarification.\
4\. Files modified.\
5\. Verification results.\
6\. Prompt log entry number.\
7\. Suggested commit message.\
\
Stop after completing H1.1 and wait for Astra's review.
~~~~

</details>

<details>
<summary>Complete referenced brief (project explanation/H1/H1.1-sol.md)</summary>

~~~~text
# H1.1 • Sol 6.2 prompt

Work on PayLink issue #8, H1.1 only. Astra has already drafted all twelve decisions in the local working copy of docs/requirements.md. Your task is to review and correct that draft for consistency. Preserve uncommitted edits. If the draft is absent, report the mismatch before editing.

Read AGENTS.md, the H1 section of docs/roadmaps/HAMZA.md, the decisions in https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8, docs/design/05-payment-state.puml and the relevant requirements. Inspect git diff -- docs/requirements.md first.

Limit requirements edits to docs/requirements.md. Also record this handoff in docs/prompt-log.md. Make the smallest necessary corrections. If everything agrees, report that and leave the file unchanged.

1. Compare each section 9 row with the scope, FR summaries, acceptance criteria, business rules, assumptions and exclusions. Preserve all 28 FR priorities and all 14 business rules. Keep proposed interpretations separate from approved requirements. Never invent approval, a callback duration, retry delays or a TA answer.
2. Check that Completed stays final. Optional FR-27 approval records a separate support decision. Financial execution awaits clarification. Only Failed can become Refunded after a successful hold release.
3. Check the proposed retry offsets from entry into Unknown, the distinction between live timeout and callback expiry, callback validation and deduplication, and the evidence needed for reconciliation. An inconclusive result retains the hold. A missing file alone cannot establish failure.
4. Check daily usage versus velocity, Cairo reset, agent funding, final rounding, promotion overlap and notification retries. A repeated key must not create another payment. Ensure wording around the sixth attempt distinguishes the fixed block threshold from proposed counting rules.
5. Where intent is ambiguous, flag it for Hamza and the team. Do not silently settle business questions.

Do not change GitHub settings, send messages, switch branches, stage, commit, push, install packages or edit code. At the end, run git diff --check -- docs/requirements.md docs/prompt-log.md and verify the twelve decision rows, FR priorities and BR identifiers against the original. Skip application tests.

Return a concise summary for Astra with changed sections, unresolved questions, verification results and a suggested PR title referencing Part of #8.

## Prompt log

Log this handoff directly in docs/prompt-log.md as part of this task, even if no requirements corrections are needed. Follow the Astra handoff rules in AGENTS.md. Quote the received message and include this brief separately if referenced by path. Use the next available number before Entry format. Report the entry number to Astra. Do not log the earlier Astra discussion on Hamza’s behalf.
~~~~

</details>


## 20. Phase 2 — H1.2 shared Money value object (Part of #8)

- **Date** 2026-12-16
- **Author** Hamza, forwarding Astra's implementation brief.
- **Stage** Implementation and TDD
- **AI tool and model** OpenAI Codex, working as Sol. Sol 6.2 was the requested role. The exact model identifier is unavailable.
- **Actual prompt** The received message and referenced implementation brief are reproduced below.
- **Summary** Wrote the Money spec first, then implemented the immutable named ESM export with decimal-string validation, exact addition, subtraction, multiplication and comparison. Arithmetic uses enough decimal precision for the operands and returns a new Money. Formatting applies half-up rounding to two places.
- **Verdict** Accepted for H1.2 after Astra independently reran all 27 Money tests and focused ESLint. Clean-install verification still depends on the decimal.js declaration in #7.
- **Verification** The initial focused Jest run failed to resolve `./money.js` before implementation (one failed suite, zero assertions run). It invoked the repository's Jest command directly because npm was absent from PATH. The same focused suite passed after implementation through `npm test -- --runTestsByPath src/shared/money/money.spec.js` (27 tests). Focused ESLint passed for both files.
- **Outstanding** Verified with a local copy of decimal.js 10.6.0 installed through a temporary npm prefix. Both package files retain their original hashes. Ahmed's issue #7 still owns the dependency declaration and remains a merge dependency.
- **Associated files or commit** `src/shared/money/money.spec.js`, `src/shared/money/money.js` and `docs/prompt-log.md`.

<details>
<summary>Complete received prompt</summary>

~~~~text
We are implementing H1.2 — Shared Money Value Object,\
part of GitHub issue #8.\
\
Read AGENTS.md and execute the complete instructions in:\
\
project explanation/H1/H1.2-sol.md\
\
Complete H1.2 in a single implementation pass, including:\
\
\- Writing the failing tests first.\
\- Implementing the immutable Money class.\
\- Exact decimal arithmetic using decimal.js.\
\- Addition, subtraction, multiplication and comparison.\
\- Half-up rounding to two decimal places.\
\- Input validation and string formatting.\
\- Focused verification and necessary corrections.\
\
Do not stop between TDD stages for approval.\
\
Keep the implementation simple, readable and easy to\
explain during our university discussion.\
\
Avoid unnecessary abstractions, additional features,\
design patterns and dependencies.\
\
Preserve all existing uncommitted work.\
\
Handle the decimal.js dependency as instructed in the\
implementation brief without interfering with Ahmed's\
assigned work.\
\
Automatically record this prompt and its complete brief\
in docs/prompt-log.md as entry #20 if available.\
\
Keep testing focused and minimize token consumption.\
\
Return one concise implementation report containing:\
\
1\. Files created or modified.\
2\. Implementation summary.\
3\. Design decisions.\
4\. Initial failing and final passing test results.\
5\. Dependency status.\
6\. Any unresolved inconsistencies.\
7\. Prompt log entry number.\
8\. Suggested TDD commit messages.\
\
Do not commit, push or begin H1.3.\
\
Complete the entire H1.2 phase before returning it\
to Astra for review.
~~~~

</details>

<details>
<summary>Complete referenced brief (project explanation/H1/H1.2-sol.md)</summary>

~~~~text
# H1.2 • Shared Money value object

Sol, complete H1.2 of PayLink issue #8 in one pass. Read AGENTS.md and the local H1.2-money.md guide. Write tests first, implement Money, simplify if needed and return one report to Astra. Continue after the expected initial failure without requesting an intermediate review.

## Scope

Use JavaScript ESM. Create or update only `src/shared/money/money.spec.js`, `src/shared/money/money.js` and the prompt log. Preserve all other work. No NestJS provider, database, configuration layer or H1.3 work.

Check the dependency from Ahmed's issue #7. Use the project's decimal.js if available. If missing, use a temporary local install for verification with `npm install --no-save --ignore-scripts decimal.js` if permitted. Leave package.json and package-lock.json unchanged. Report the version used and flag #7 as a merge dependency if undeclared. If installation is blocked, still write both files, report the verification gap and never substitute floating-point arithmetic.

## Contract and examples

Export a named immutable Money class. Use decimal.js internally without changing global settings. Keep the implementation easy to explain.

- Construct with a decimal string such as new Money("350.00"). Reject JavaScript numbers, blank strings, malformed amounts and non-finite values.
- add(other) and subtract(other) accept Money. Arithmetic returns a new Money and leaves the inputs unchanged. Check "0.10" + "0.20" gives "0.30" and "352.50" minus "2.50" gives "350.00".
- multiply(factor) accepts a decimal string and rejects numeric inputs. Check "2.50" times "0.40" gives "1.00" and "2.01" times "0.50" gives "1.01".
- compare(other) compares Money values and returns -1, 0 or 1. Cover lower, equal and higher amounts, including "2.5" equal to "2.50".
- Keep intermediate precision. Format final results with toString() using half-up rounding and exactly two decimal places. Test that adding two "0.005" amounts yields "0.01".

## Verification and handoff

Use Jest globals from `@jest/globals` and import Money from `./money.js`. Run `npm test -- --runTestsByPath src/shared/money/money.spec.js` after writing the tests and again after implementation. Distinguish a missing module from an assertion failure. Record both actual results. Fix failures within scope and rerun only the affected tests.

Log the received message and this brief directly in the next available entry in docs/prompt-log.md per AGENTS.md. Include actual verification results and leave the verdict pending Astra's review. Keep existing entries intact.

Do not switch branches, stage, commit or push. Leave the spec and implementation separate for TDD commit preparation. Return one concise report with changed paths, test results, dependency status, log entry number and any unresolved issues. Stop before H1.3.
~~~~

</details>


## 21. Phase 2 — H1.3 to H1.6 database foundation (Part of #8)

- **Date** 2026-12-16
- **Author** Hamza, forwarding Astra's database foundation brief.
- **Stage** Implementation and verification
- **AI tool and model** OpenAI Codex, working as Sol. The exact model identifier is unavailable.
- **Actual prompt** The received message and referenced implementation brief are reproduced below.
- **Summary** Added a settings-based PostgreSQL pool, same-client TransactionRunner, and API startup migrations with pool shutdown. Created the 13 base and 10 participant tables, then the cross-module constraints and indexes. Added explicit development seeding and ADR-003 with one writer for every table. Reviewed the schema against the ER diagram and issue #8. Left provisional refunds and single-use inquiries out of the baseline and allowed reconciliation outbox events without a payment.
- **Verdict** Fixed during Astra’s review. Migration 004 ties each referenced callback, retry or notification to the same payment as its outbox event. Astra applied all four migrations on disposable PostgreSQL 17 and verified the three composite foreign keys. The earlier suite results below describe Sol’s original three migrations.
- **Verification** Ran four integration tests successfully on Docker Desktop PostgreSQL 17.12 after correcting a seed query parameter type mismatch. The tests covered commit, rollback, client release, initial 13 and final 23 tables, NUMERIC(18,2), migration history and preserved rows after a repeat run, duplicate and foreign-key rejection, ledger hold resolution and immutability, payment-free reconciliation outbox work, and two seed runs that preserve admin edits. The seed CLI, scoped ESLint and Babel build passed. Compose startup and rebuild returned healthy, the image contained all three SQL files and the compiled runner, and the database retained the probe row with unchanged migration history. Compose used a temporary context with the missing runtime dependencies declared there. Disposable containers were stopped and volumes were preserved.
- **Outstanding** Ahmed's open issue #7 owns the runtime package and lockfile declarations and shared settings and CI wiring. Verified locally with pg 8.23.1, node-pg-migrate 9.0.1 and decimal.js 10.6.0. The repository package files were unchanged. The Accounts owner still needs to confirm the development hash format in #21. Beshoy and Ahmed Ali still need to review their tables and adapter contracts, including the required-input field names and the canonical callback contract. Runtime rule settings remain with their designated owners.
- **Associated files or commit** `src/shared/database/`, `src/main.js`, `migrations/`, `Dockerfile`, `.dockerignore`, `scripts/seed.js`, `docs/adr/ADR-003-data-ownership.md` and `docs/prompt-log.md`.

<details>
<summary>Complete received prompt</summary>

~~~~text
Astra has reviewed and approved H1.2.\
\
We are accelerating development by combining related\
features into a single implementation batch.\
\
Complete the remaining H1 work under GitHub issue #8.\
\
Read AGENTS.md and execute the complete instructions in:\
\
project explanation/H1/H1-database-sol.md\
\
IMPLEMENTATION SCOPE\
\
H1.3 — PostgreSQL connection pool and TransactionRunner.\
H1.4 — Database migrations for all 23 baseline tables.\
H1.5 — Repeatable seed data and business configuration.\
H1.6 — ADR-003 data ownership and foundation verification.\
\
Complete all four parts in one pass without stopping\
for intermediate reviews.\
\
IMPORTANT\
\
\- Keep the implementation simple and easy to explain.\
\- Follow the existing architecture and ER diagram.\
\- Avoid unnecessary abstractions and additional features.\
\- Preserve existing Money implementation and documentation.\
\- Check Ahmed's issue #7 and respect teammate ownership.\
\- Continue independent implementation wherever dependencies\
&#x20; are missing.\
\- Use Docker Desktop for database verification.\
\- Perform focused testing at the end.\
\- Fix inconsistencies within scope.\
\- Do not start H2.\
\
PROMPT LOGGING\
\
Automatically record this prompt and its complete brief\
as entry #21 if available.\
\
Preserve previous entries and record actual results.\
\
FINAL REPORT\
\
Return one concise report containing:\
\
1\. Implementation summary for each phase.\
2\. Files created and modified.\
3\. Database tables created.\
4\. Seed data implemented.\
5\. Architecture decisions.\
6\. Verification results.\
7\. Outstanding dependencies and blockers.\
8\. Suggested commit groups.\
9\. Prompt log entry number.\
\
Do not commit, push or create pull requests.\
\
Return the complete implementation to Astra for review.
~~~~

</details>

<details>
<summary>Complete referenced brief (project explanation/H1/H1-database-sol.md)</summary>

~~~~text
# Sol handoff • Finish the H1 database foundation (H1.3–H1.6)

Complete the remaining database work from PayLink issue #8 in one pass. Return one report to Astra. Keep each deliverable easy to review separately. Read AGENTS.md, docs/roadmaps/HAMZA.md, docs/design/06-database-er.puml (including constraint comments), docs/requirements.md and the H1.3–H1.6 guides in this directory. Use issue #8 for the fixed values, ownership and acceptance criteria.

## Check dependencies once

Inspect the current checkout, outstanding changes and Ahmed's #7 before editing. Preserve the existing Money files and documentation. Reuse shared packages, database settings and test setup where available. If #7 is missing, continue independent work, including SQL, seed data, transaction logic, tests and the ADR. Use temporary local dependencies or a disposable PostgreSQL 17 database if available. Do not take over shared package management, CI, authentication or other teammates' features. Record any unverified integration points precisely.

## One implementation

- **H1.3** In src/shared/database/ provide one settings-based pg pool and TransactionRunner.run(work). Pass one checked-out client to work, return its result on commit, roll back on failure, propagate the error and always release the client. Close the pool on shutdown.
- **H1.4** Use the planned node-pg-migrate tooling under migrations/. Create the 13 base tables and 10 remaining tables in dependency order, then cross-module foreign keys. Follow the ER checks, uniqueness, field types and indexes. Use NUMERIC(18,2) for EGP amounts. Omit provisional refund_requests. Allow outbox_events.payment_id to be null for reconciliation. Run pending migrations on API startup only, before accepting requests. Verify the runtime Docker image contains the migrations and runner. Include the necessary Dockerfile copy if missing. Coordinate .dockerignore with #7 and report any remaining exclusion.
- **H1.5** In scripts/seed.js add repeatable development data. Include ElectroCo, AquaCo and TopUpNet with their required fields, one test user per supported role and the fee and limit values in #8 section 4.7, including both internet tiers. Use stable keys, parameterized queries and safe test credentials compatible with the agreed auth contract. Preserve existing records and admin edits. Keep seeding explicit.
- **H1.6** Write docs/adr/ADR-003-data-ownership.md. Compare module-owned writes in one database with a database per module. Explain the trade-off using a payment and wallet hold. Assign exactly one writing module to each of the 23 actual tables. Identify which tables require Beshoy’s and Ahmed’s reviews.

## Focused verification and delivery

Use only an isolated test database. Never clear shared data or remove existing volumes. With one test setup, verify transaction commit, rollback and cleanup, fresh migrations, repeat startup, all 23 names, money types, idempotency/event/notification uniqueness and a reconciliation event without a payment. Seed twice and compare counts, keys and rule values. Run the scoped integration checks and Compose smoke test where available. Fix failures within scope and rerun only affected checks. Distinguish passed checks from blocked ones.

Log the exact forwarded message and this brief once in the next available docs/prompt-log.md entry, including actual verification and remaining blockers. Leave the verdict pending Astra review. Do not stage, commit, switch branches, push, publish a PR or start H2. Return changed paths, test results, dependencies, log number and proposed separate commit groups for database, seed and ADR work.
~~~~

</details>


## 22. Phase 2 — H2 Accounts, authentication, roles and audit (Part of #21)

- **Date** 2026-12-16
- **Author** Hamza, forwarding Astra's H2 brief.
- **Stage** Implementation and verification
- **AI tool and model** OpenAI Codex, working as Sol. The exact model identifier is unavailable.
- **Actual prompt** The received message and referenced implementation brief are reproduced below.
- **Summary** Implemented all seven H2 routes, asynchronous salted scrypt, expiring bearer JWTs, role checks, safe profile lookup, approved verification and independent manual and temporary blocking. Registration creates the account, empty wallet and audit record together. Verification and blocking write audit records in the same transaction. Retained H1's schema and database ownership. Added the required @nestjs/jwt 12.0.5 dependency and documented routes, guards, ports and seed hash generation.
- **Verdict** Accepted for H2. Astra reviewed all seven routes, the shared guards, transaction boundaries and audit records, then independently ran all 19 H2 tests against the CI setup with disposable PostgreSQL 17. All passed. The module-local contracts still need alignment with #12.
- **Verification** All 51 tests passed across six suites on the first H1/H2 regression run with separate PostgreSQL 17 databases. Corrected the control-character regex flagged by ESLint and moved the block rule into domain coverage. All 46 affected tests passed on rerun, with 100% coverage for the configured domain files. ESLint, Babel build, Compose startup and rebuild passed. Live smoke requests confirmed health, registration, persisted login and authenticated profile after rebuild. Hosted GitHub Actions were not run.
- **Outstanding** The checkout lacks #7 shared settings and #12 shared contracts. H2 uses module-local provider tokens matching the brief and minimal JWT settings pending integration with Ahmed and Beshoy. Production requires JWT_SECRET. The existing H1 migrations and Money implementation were kept.
- **Associated files or commit** `src/shared/auth/`, `src/modules/accounts-wallet/`, `src/modules/audit/`, `src/shared/database/database.module.js`, `src/main.js`, `package.json`, `package-lock.json`, `compose.yaml`, `.env.example`, `.github/workflows/ci.yml`, `README.md`, `docs/accounts-api.md` and `docs/prompt-log.md`.

<details>
<summary>Complete received prompt</summary>

~~~~text
Astra has reviewed H1 and prepared the H2 feature branch.\
\
We are implementing H2 — Accounts, Authentication,\
Roles and Audit Log, GitHub issue #21.\
\
Current branch:\
feature/21-accounts-auth-audit\
\
Read AGENTS.md and execute the complete implementation\
brief located at:\
\
project explanation/H2/H2-sol.md\
\
Complete H2 in one implementation pass.\
\
IMPLEMENTATION SCOPE\
\
\- Customer registration and automatic wallet creation.\
\- Secure password hashing and verification.\
\- JWT authentication.\
\- Role-based authorization guards.\
\- Current authenticated user.\
\- Customer verification upgrades.\
\- Manual and temporary account blocking.\
\- Transactional audit logging.\
\- Administrator audit log search.\
\- All seven specified API endpoints.\
\- Required unit and integration tests.\
\
IMPORTANT\
\
Keep everything simple, readable and easy to explain\
during our university project discussion.\
\
Follow the existing modular monolith architecture.\
\
Reuse H1's PostgreSQL pool, TransactionRunner, migrations\
and existing database schema.\
\
Respect Beshoy's shared contracts and Ahmed's configuration\
responsibilities. Check their latest progress before\
implementing dependencies.\
\
Do not introduce unnecessary abstractions, additional\
features or excessive tests.\
\
Do not implement H3 wallet operations yet.\
\
Perform focused verification at the end and correct\
any inconsistencies within scope.\
\
Ensure existing H1 functionality and CI remain working.\
\
PROMPT LOGGING\
\
Automatically record this prompt and its complete\
implementation brief in docs/prompt-log.md as entry #22\
if available.\
\
Preserve previous entries and document actual results.\
\
FINAL REPORT\
\
Return one concise report containing:\
\
1\. Features implemented.\
2\. Files created and modified.\
3\. API endpoints and example requests.\
4\. Architecture and security decisions.\
5\. Test results.\
6\. Outstanding dependencies or conflicts.\
7\. Instructions for teammates using the role guard.\
8\. Prompt log entry number.\
9\. Suggested commit groups.\
\
Do not commit, push or create pull requests.\
\
Complete H2 as a whole and return it to Astra for review.
~~~~

</details>

<details>
<summary>Complete referenced brief (project explanation/H2/H2-sol.md)</summary>

~~~~text
# Sol handoff • H2, issue #21

Implement the complete H2 phase in one pass. Read AGENTS.md, issues #21 and #12, docs/roadmaps/HAMZA.md, FR-1, FR-2, FR-21, FR-25 and NFR-5, ADR-003, and H1's users, wallets and audit_logs schema. Work on feature/21-accounts-auth-audit. Preserve H1 and other work. No intermediate handoffs.

## Dependencies and scope

Check the current checkout for #7 settings and #12 contracts first. Reuse them when present. If absent, follow the signatures below with simple providers in Hamza’s modules. Use test doubles only in tests. Do not create a parallel shared framework or edit Beshoy’s contracts. Report any provisional wiring before merge. Keep NestJS JavaScript ESM, @Bind() and @Dependencies() where needed. Keep /health working.

Use src/shared/auth/, src/modules/accounts-wallet/ and src/modules/audit/. Wire the modules in the app. Reuse the existing TransactionRunner and pool. Keep the code straightforward, with no extra endpoints or speculative architecture.

## HTTP contract

| Route | Access and behavior |
| --- | --- |
| POST /auth/register | Public. Validate identifier and password and any provided contact fields. Set Customer and Basic on the server. Reject privileged fields. Create user and one empty EGP wallet atomically. Return 400 on invalid input and 409 on duplicate identifier, including a race. |
| POST /auth/login | Public. Verify the hash, give a generic 401 for bad credentials, and issue a signed expiring bearer token. |
| GET /accounts/me | Authenticated. Return only the caller’s safe profile, verification level and effective block status. |
| GET /admin/audit-logs | Administrator only. Return a bounded read-only list with simple parameterized filters such as actor and action. |
| POST /admin/accounts/:id/verify | Administrator only. Apply the approved Basic to Verified upgrade to a customer. No external KYC or limit calculations. |
| POST /support/accounts/:id/block | Support only. Set the customer's manual block and audit the reason. |
| POST /support/accounts/:id/unblock | Support only. Clear only the manual block and audit the reason. |

Use the exact database roles Customer, Agent, Administrator and Support. Use a reusable authentication and role guard. Verify the token signature, allowed algorithm and expiry before exposing a trusted current user. Missing or invalid credentials return 401 and unauthorized roles return 403. Validate target IDs and handle missing accounts. Never expose password hashes, credentials or tokens in logs, audit details or profile responses.

Use the agreed password format or async Node scrypt with a fresh salt, timing-safe comparison and explicit cost and memory settings following [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt). Document how to supply a compatible SEED_PASSWORD_HASH to the existing seed CLI. Use the planned @nestjs/jwt library for [token verification](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html#jwt). If missing, add only that required package and lockfile change. Never hardcode signing keys. Keep documented configuration, clean Compose startup and CI compatible. Use ephemeral test keys and fail clearly for missing required production configuration.

## Module contracts

- AccountsPort.getAccount(tx, id, { lock }) uses the supplied client and SELECT FOR UPDATE when requested. Return only the fields consumers need. AccountsPort.getContact(id) provides notification contact fields without credentials.
- AccountsPort.blockTemporarily(tx, id, until, reason) uses the supplied transaction, preserves the manual flag and avoids shortening a longer active block. Effective payment blocking is manual_blocked OR blocked_until in the future. Keep login separate from payment blocking.
- AuditPort.record(tx, { actorId, actorType, action, entityType, entityReference, reason, details }) inserts on the caller’s client. Map system and user actors to the schema correctly. Audit registration, verification and each manual or temporary block change in the same transaction. Never commit independently. Preserve append-only enforcement.

## Verification and delivery

Use concise Jest unit cases for token validity and independent block rules. Exercise the seven routes with Supertest and disposable PostgreSQL for registration, duplicate and invalid input, login, 401/403, own profile, verification, support changes, admin-only audit access and rollback. Verify one wallet and no sensitive fields. H1’s database suite requires an empty public schema. Isolate fixtures so both suites pass in either order, without resetting an existing database. Run focused checks at the end, including lint and build. Verify startup if wiring changes. Fix scoped errors and report blocked checks honestly.

Record this message and the exact referenced brief once in docs/prompt-log.md using the next available number before Entry format. Do not log secrets or claim Astra approval. Report changed files, API examples with placeholders, test results, dependency decisions and suggested commit groups for auth, accounts/audit and verification/blocks. Include guard usage for teammates. No H3 wallet operations, fraud engine, posts to GitHub, staging, commits or pushes. Return one report to Astra for review.
~~~~

</details>


## Entry format

Copy this format for future DevOps, Requirements, or Design prompts.

- **Date** YYYY-MM-DD
- **Author**
- **Stage**
- **AI tool and model**
- **Actual prompt**
- **Summary**
- **Verdict** Accepted, Fixed, or Rejected, with the reason and verification when available
- **Associated files or commit**
