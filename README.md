# PayLink

PayLink is a university project for paying electricity, water, mobile, and internet bills from a digital wallet. Phase 1 provides a runnable API skeleton with `GET /health` and a PostgreSQL service for local development. Wallets, bill payments, biller integrations, and database access are Phase 2 work.

The backend uses NestJS 12, JavaScript, Node.js 24 LTS, and npm. PostgreSQL 17 runs through Docker Compose. GitHub Actions runs the CI checks. The team will develop the backend as a modular monolith with hexagonal boundaries.

| Team member | Phase 1 responsibility |
| --- | --- |
| Hamza | DevOps |
| Beshoy | Requirements |
| Ahmed Ali | Design and architecture |

## Team Roadmaps

These files show who does what in Phase 2, in which order, and who is waiting for whom.

| Roadmap | Use it for |
| --- | --- |
| [Shared roadmap](docs/roadmaps/README.md) | All 24 main issues, dependencies, checkpoints and submission |
| [Hamza](docs/roadmaps/HAMZA.md) | Hamza's 8 issues, step by step |
| [Beshoy](docs/roadmaps/BESHOY.md) | Beshoy's 8 issues, step by step |
| [Ahmed Ali](docs/roadmaps/AHMED-ALI.md) | Ahmed Ali's 8 issues, step by step |

Progress is tracked on the [project board](https://github.com/users/Beshoy21/projects/2/views/1).

## Run with Docker Compose

You need Git, access to the private GitHub repository, and a running Docker Engine with the Compose plugin and Linux container support. On Windows or macOS, Docker Desktop provides the Docker components. For native development, install Node.js and npm as described below.

```sh
git clone https://github.com/Ossawy/PayLink_SW_ARCH_Project.git
cd PayLink_SW_ARCH_Project
docker compose up
```

Compose starts PostgreSQL and waits for it to accept connections before starting NestJS. Open [http://localhost:3000/health](http://localhost:3000/health) or run the following from another terminal.

```sh
curl -fsS http://localhost:3000/health
```

Expect HTTP 200 and `{"status":"ok"}`. This checks API liveness. Compose checks PostgreSQL readiness separately with `pg_isready`.

Compose has built-in local defaults. To override them, copy `.env.example` to `.env` and edit the values. On Windows PowerShell use `Copy-Item .env.example .env` and `curl.exe`. Set `API_PORT` to change the published API port, which defaults to `3000` on loopback. The API can reach PostgreSQL as `db:5432` on the Compose network. PostgreSQL has no published host port.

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

`npm start` runs the compiled app on port `3000` by default. Set `PORT` to override the native port. Jest sends an HTTP request to the NestJS app and checks the health endpoint's status and JSON response.

## Git workflow and CI

`main` is the default branch. Track work in GitHub issues, branch from `main`, and open a pull request back into `main`. The active **Protect main** ruleset requires one approving review and successful **Node checks** and **Compose smoke test** results. Ask a teammate to review the PR and resolve all review conversations before merging.

On GitHub-hosted runners, the **CI** workflow runs on all branch and tag pushes, including `phase-1`, and on pull requests into `main`. **Node checks** installs from the npm lockfile, lints, builds, and runs Jest. **Compose smoke test** starts both services from a clean checkout, waits for them to become healthy, and checks `/health`. It repeats the check after an explicit rebuild. See the **Checks** tab on the pull request or the repository's **Actions** tab for hosted results.

Confirm that the instructor and TAs have repository access. After the Phase 1 pull requests are reviewed and merged, place `phase-1` on the exact submission commit, push the tag, and check that both jobs are green under **Actions**.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Docker cannot connect to its daemon | Start Docker Desktop or Docker Engine and run `docker info`. |
| Port 3000 is occupied | Stop the existing listener or set a free `API_PORT` in `.env`, then use that port in the health URL. |
| A service fails to start | Run `docker compose config --quiet`, `docker compose ps`, and `docker compose logs api db`. |
| Database overrides differ from the original settings | The PostgreSQL image applies its initial user, database, and password when the named volume is first initialized. Reuse the original values or ask the team how to migrate the existing database. |
| `npm start` cannot find `dist/main.js` | Run `npm ci` and `npm run build` first. |

See the [AI prompt log](docs/prompt-log.md) for the DevOps development record.
