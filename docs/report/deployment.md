# CI/CD Pipeline and Deployment Report Section

## 1. Automated CI/CD Pipeline (`.github/workflows/ci.yml`)

Every push and pull request runs two required jobs:

1. **Node checks:**
   - Checks out the repository, installs Node 24 from `.nvmrc`, and runs `npm ci`, `npm run lint`, and `npm run build` (Babel transpile to `dist/`).
   - Starts ephemeral **PostgreSQL 17** and **RabbitMQ 4** containers and executes the full Jest suite (`npm test -- --coverage`), covering unit, API, PostgreSQL integration, RabbitMQ outbox/worker integration, and all 8 hard cases.
   - Enforces a strict **> 70%** (`70.01%`) line coverage gate across `src/shared/money/`, `src/modules/**/domain/`, and `src/modules/**/application/`.
   - Publishes the coverage summary table to the GitHub Actions job summary and uploads `coverage/` as the `coverage-report` artifact.
2. **Compose smoke test:**
   - Builds commit-tagged Docker images (`paylink-app:<sha>` from `Dockerfile` and `paylink-mocks:<sha>` from `mocks/Dockerfile`). Both run as non-root `USER node` with no test files or secrets inside.
   - Validates `compose.yaml` and `compose.dev.yaml`, boots all **7 containers** (`api`, `worker`, `db`, `rabbitmq`, `electroco`, `aquaco`, `topupnet`), and waits for all health checks to report healthy.
   - Verifies `GET /health` (liveness) and `GET /health/ready` (PostgreSQL + RabbitMQ readiness).
   - Verifies production seed refusal, idempotent demo seeding, login, end-to-end ElectroCo bill payment via `scripts/paylink-cli.js`, and a live `scripts/deploy.sh` + `scripts/rollback.sh` cycle.
3. **Deploy local stack (`main` only):**
   - Runs only on pushes to `main` after both `Node checks` and `Compose smoke test` succeed (`if: github.event_name == 'push' && github.ref == 'refs/heads/main'`).
   - Executes `bash scripts/deploy.sh "${{ github.sha }}"` on the team's self-hosted runner and fails the job if `/health` or `/health/ready` does not return HTTP 200.

## 2. Health Checks and Rollback

- `GET /health` stays fast and independent for container liveness.
- `GET /health/ready` checks live PostgreSQL (`SELECT 1`) and RabbitMQ reachability, returning HTTP 503 during dependency outages and recovering automatically without restarting the API.
- The worker updates a heartbeat file (`/tmp/paylink-worker.alive`) verified by its Docker health check.
- Rollback uses `bash scripts/rollback.sh [previous-tag]` to start the previous commit-tagged images without rebuilding or touching PostgreSQL/RabbitMQ volumes. See [docs/deployment/rollback.md](../deployment/rollback.md) and [docs/deployment/README.md](../deployment/README.md).

## 3. Cloud Deployment Comparison

See [docs/deployment/comparison.md](../deployment/comparison.md) for the full one-page cost, scaling, and risk comparison across local Docker Compose (\$0/mo), a single Cloud VM (~\$35–\$45/mo), and Managed Containers + Managed Data (~\$95–\$130/mo).
