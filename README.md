# PayLink

PayLink is a university project for paying bills from a digital wallet. Docker Compose starts the API, worker, PostgreSQL, RabbitMQ and the three mock billers. The API applies migrations at startup. See the [Phase 2 report](docs/PayLink_Final_Report.pdf), [architecture decisions](docs/adr/) and [pattern catalogue](docs/patterns/README.md). See the [grading checklist](docs/grading-checklist.md) for integration and release evidence.

The [accounts and audit API](docs/accounts-api.md) covers registration, login, account administration, support blocks and audit searches. The [wallet API](docs/wallet-api.md) covers balance and deposits.

The backend uses NestJS 12, JavaScript, Node.js 24 LTS, and npm. PostgreSQL 17 runs through Docker Compose. GitHub Actions runs the CI checks. The backend is a modular monolith with hexagonal boundaries.

| Team member | Phase 1 | Phase 2 |
| --- | --- | --- |
| Hamza | DevOps | Requirements and product |
| Beshoy | Requirements | Architecture |
| Ahmed Ali | Design and architecture | Quality and DevOps |

## Documents

| Document | What it shows |
| --- | --- |
| [Final report](docs/PayLink_Final_Report.pdf) | Phase 2 in a few pages |
| [Demo video](https://drive.google.com/drive/folders/1Kh1PVo_PKDGM7mAvm4k7PTDECZnodQ2o?usp=sharing) | The running system |
| [Grading checklist](docs/grading-checklist.md) | Every requirement with its proof |
| [Design patterns](docs/patterns/README.md) and [decisions](docs/adr/) | Why PayLink is built this way |
| [ElectroCo v2](docs/electroco-v2-change.md) | Proof that only ElectroCo changed |
| [Tests](docs/report/testing.md), [load test](docs/testing/load-test.md) and [final review](docs/final-review.md) | Results and known limits |
| [Pipeline](docs/report/deployment.md) and [deployment](docs/deployment/README.md) | CI, deployment and rollback |
| [Test page](docs/testing/test-page.md) | Try the whole system in the browser with `npm run ui` |
| [Requirements](docs/requirements.md) and [diagrams](docs/design/) | What PayLink must do, and its design |
| [Phase 1 report](docs/PayLink_Phase_1_Report.pdf) | The earlier design phase |

Progress is tracked on the [project board](https://github.com/users/Beshoy21/projects/2/views/1).

## Run with Docker Compose

You need Git, access to the private GitHub repository, and a running Docker Engine with the Compose plugin and Linux container support. On Windows or macOS, Docker Desktop provides the Docker components. For native development, install Node.js and npm as described below.

```sh
git clone https://github.com/Ossawy/PayLink_SW_ARCH_Project.git
docker compose -f PayLink_SW_ARCH_Project/compose.yaml up --build
```

Compose starts the seven services. Open [http://localhost:3000/health](http://localhost:3000/health) or run the following from another terminal.

```sh
curl -fsS http://localhost:3000/health
```

Expect HTTP 200 and `{"status":"ok"}`. This checks API liveness. Use /health/ready to check PostgreSQL and RabbitMQ readiness.

Compose has built-in local defaults. To override them, enter the project directory, copy `.env.example` to `.env` and edit the values. On Windows PowerShell use `Copy-Item .env.example .env` and `curl.exe`. Set `API_PORT` to change the published API port, which defaults to `3000` on loopback. The API reaches PostgreSQL at `db:5432` on the Compose network. PostgreSQL has no published host port.

The new database has no billers or users. Choose a password for the demo users, set `DEMO_PASSWORD` in `.env`, and run this once:

```sh
docker compose run --rm demo-data
```

It adds the billers, fees, limits and four users: `demo-customer`, `demo-agent`, `demo-admin` and `demo-support`, all ending in `@example.test`. Running it again changes nothing, so a new password needs a new database.

Compose also starts the ElectroCo mock, a fake electricity company, on [http://localhost:4001](http://localhost:4001). Set `ELECTROCO_PORT` to use another port. Every meter owes 350.00 EGP, except 404. To try a problem, change its mode to `slow`, `refuse`, `broken` or `down`, and use `normal` to change it back.

```sh
curl -X POST http://localhost:4001/control -d '{"mode":"down"}'
```

Run `docker compose up --build` after changes to the API or Dockerfile. Use Ctrl+C to stop an attached session, then run `docker compose down` to remove the containers and network while retaining the PostgreSQL volume.

## Run and test locally

Install Node.js 24 LTS, version 24.11.0 or newer within the 24.x line. The HTTP health test runs without PostgreSQL. The API applies migrations before listening, so native startup requires a reachable PostgreSQL database and the [database settings](docs/adr/ADR-003-data-ownership.md#local-setup). Run these commands from the repository root.

```sh
npm ci
npm run lint
npm run build
npm test
npm start
```

`npm start` runs the compiled app on port `3000` by default. Set `PORT` to override the native port. For local development, set `NODE_ENV=development` to use an ephemeral signing key or set `JWT_SECRET` to a randomly generated value of at least 32 bytes.

## Git workflow and CI

`main` is the default branch. Track work in GitHub issues, branch from `main`, and open a pull request back into `main`. The active **Protect main** ruleset requires one approving review and successful **Node checks** and **Compose smoke test** results. Ask a teammate to review the PR and resolve all review conversations before merging.

The **CI** workflow runs on every push. Pull requests show the results from their latest branch commit. **Node checks** installs from the lockfile, lints, builds and runs Jest against PostgreSQL 17. It reports line coverage for Money and module domain code and requires more than 70%. For local integration tests, set `PAYLINK_H1_TEST_DATABASE_URL` and `PAYLINK_H2_TEST_DATABASE_URL` to separate empty disposable databases. Each suite skips when its URL is unset. **Compose smoke test** checks `/health` on startup and after rebuilding the image. See the PR checks for hosted results.

Confirm that the instructor and TAs have repository access. After the Phase 1 pull requests are reviewed and merged, place `phase-1` on the exact submission commit, push the tag, and check that both jobs are green under **Actions**.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Docker cannot connect to its daemon | Start Docker Desktop or Docker Engine and run `docker info`. |
| Port 3000 is occupied | Stop the existing listener or set a free `API_PORT` in `.env`, then use that port in the health URL. |
| A service fails to start | Run `docker compose config --quiet`, `docker compose ps`, and `docker compose logs api db electroco`. |
| Database overrides differ from the original settings | The PostgreSQL image applies its initial user, database, and password when the named volume is first initialized. Reuse the original values or ask the team how to migrate the existing database. |
| `npm start` cannot find `dist/main.js` | Run `npm ci` and `npm run build` first. |

## AI prompt logs

- [Phase 1 archive](docs/phase-1-prompt-log.md)
- [Phase 2 team index](docs/prompt-log.md)
- Phase 2 entries by [Hamza](docs/prompt-log/hamza.md), [Beshoy](docs/prompt-log/beshoy.md), and [Ahmed Ali](docs/prompt-log/ahmed-ali.md)
