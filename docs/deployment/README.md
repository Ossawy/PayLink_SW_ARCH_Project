# Local Deployment and Self-Hosted Runner

PayLink deploys automatically from `main` after both **Node checks** and **Compose smoke test** pass. Feature branches and pull requests never trigger deployment.

## 1. Prerequisites on the Deployment Laptop

- Docker Engine / Docker Desktop with Compose v2 (`docker compose version`)
- Bash (`git bash` on Windows or native shell on Linux/macOS) and `curl`
- Optional `.env` copied from `.env.example` (set `DEMO_PASSWORD` if seeding demo data)

## 2. Registering the GitHub Actions Self-Hosted Runner

1. Open **Repository Settings → Actions → Runners → New self-hosted runner**.
2. Choose the laptop's OS (Windows/Linux/macOS) and run the provided download and `./config.sh` (or `.\config.cmd`) commands in an isolated runner folder.
3. Start the runner (`./run.sh` or install it as a service) and confirm it appears **Idle** under **Settings → Actions → Runners**.
4. When a commit is pushed to `main`, the `Deploy local stack` job in `.github/workflows/ci.yml` executes `bash scripts/deploy.sh "${{ github.sha }}"`.

## 3. Manual Deployment

To deploy the current commit manually:

```sh
bash scripts/deploy.sh
```

What `scripts/deploy.sh` does:
1. Builds `paylink-app:<tag>` (`Dockerfile`) and `paylink-mocks:<tag>` (`mocks/Dockerfile`) tagged with the Git commit SHA.
2. Saves the previous deployed tag in `.deploy/previous-tag`.
3. Starts all 7 containers (`api`, `worker`, `db`, `rabbitmq`, `electroco`, `aquaco`, `topupnet`) with `PAYLINK_TAG=<tag> docker compose up -d --no-build --wait --wait-timeout 120`.
4. Verifies both `GET /health` (liveness) and `GET /health/ready` (PostgreSQL + RabbitMQ readiness). Any non-200 response fails the deployment.
5. Writes the healthy tag to `.deploy/current-tag`.
