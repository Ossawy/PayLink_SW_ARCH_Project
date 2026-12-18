# Local Deployment and Self-Hosted Runner

PayLink deploys automatically from `main` after both **Node checks** and **Compose smoke test** pass. Feature branches and pull requests never trigger deployment.

## 1. Prerequisites on the Deployment Laptop

- Docker Engine / Docker Desktop with Compose v2 (`docker compose version`)
- Bash (`git bash` on Windows or native shell on Linux/macOS) and `curl`
- Optional persistent environment file outside the Git checkout at `${PAYLINK_DEPLOY_STATE_DIR:-$HOME/.paylink-deploy}/deploy.env` (or a custom path via `PAYLINK_ENV_FILE`), copied from `.env.example` so `actions/checkout` never wipes runtime configuration between runs

## 2. Registering the GitHub Actions Self-Hosted Runner

1. Open **Repository Settings → Actions → Runners → New self-hosted runner**.
2. Choose the laptop's OS (Windows/Linux/macOS) and run the provided download and `./config.sh` (or `.\config.cmd`) commands in an isolated runner folder.
3. Optional: set `PAYLINK_DEPLOY_STATE_DIR` and `PAYLINK_ENV_FILE` in the runner's environment (defaults are `${HOME}/.paylink-deploy` and `${PAYLINK_DEPLOY_STATE_DIR}/deploy.env`).
4. Start the runner (`./run.sh` or install it as a service) and confirm it appears **Idle** under **Settings → Actions → Runners**.
5. When a commit is pushed to `main`, the `Deploy local stack` job in `.github/workflows/ci.yml` verifies that `${{ github.sha }}` is still the current tip of `main` (skipping stale runs so an older commit can never overwrite a newer one) before executing `bash scripts/deploy.sh "${{ github.sha }}"`. The job also uses `concurrency: { group: deploy-local-stack, cancel-in-progress: false }` so overlapping pushes never race.

## 3. Manual Deployment

To deploy the current commit manually:

```sh
bash scripts/deploy.sh
```

What `scripts/deploy.sh` does:
1. Acquires an exclusive lock (`${PAYLINK_DEPLOY_STATE_DIR}/deploy.lock`, using `flock` with a portable lock-directory fallback) so concurrent deploys and manual rollbacks cannot race.
2. Builds `paylink-app:<tag>` (`Dockerfile`) and `paylink-mocks:<tag>` (`mocks/Dockerfile`) tagged with the Git commit SHA.
3. Saves the previous deployed tag in `${PAYLINK_DEPLOY_STATE_DIR}/previous-tag` outside the Git checkout so `actions/checkout` cleans never erase rollback history.
4. Starts all 7 containers (`api`, `worker`, `db`, `rabbitmq`, `electroco`, `aquaco`, `topupnet`) under Compose project `${COMPOSE_PROJECT_NAME:-paylink}` (passing `--env-file` if `PAYLINK_ENV_FILE` exists) with `PAYLINK_TAG=<tag> docker compose up -d --no-build --wait --wait-timeout 120`.
5. Resolves the API's actual published port via `docker compose port api 3000` (honoring any `API_PORT` set in `deploy.env`) and verifies both `GET /health` (liveness) and `GET /health/ready` (PostgreSQL + authenticated RabbitMQ readiness). Any non-200 response fails the deployment.
6. Writes the healthy tag to `${PAYLINK_DEPLOY_STATE_DIR}/current-tag`.
