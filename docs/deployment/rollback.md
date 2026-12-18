# Rollback Procedure

Every deployment tags both images (`paylink-app:<sha>` and `paylink-mocks:<sha>`) with the Git commit SHA and records `previous-tag` and `current-tag` in `${PAYLINK_DEPLOY_STATE_DIR:-$HOME/.paylink-deploy}` (outside the Git checkout). Rolling back restarts the previous verified image tag without rebuilding.

## 1. Roll Back to the Previous Version

```sh
# Roll back automatically to ${PAYLINK_DEPLOY_STATE_DIR}/previous-tag:
bash scripts/rollback.sh

# Or roll back to a specific commit tag:
bash scripts/rollback.sh <previous-commit-sha>
```

What `scripts/rollback.sh` does:
1. Acquires the same exclusive deploy lock (`${PAYLINK_DEPLOY_STATE_DIR}/deploy.lock`) used by `scripts/deploy.sh` so a manual rollback cannot race an automated deployment.
2. Resolves `<target-tag>` from the first argument or from `${PAYLINK_DEPLOY_STATE_DIR}/previous-tag`.
3. Confirms `paylink-app:<target-tag>` and `paylink-mocks:<target-tag>` exist locally.
4. Runs `PAYLINK_TAG=<target-tag> docker compose --project-name "${COMPOSE_PROJECT_NAME:-paylink}" up -d --no-build --wait --wait-timeout 120` (loading `${PAYLINK_ENV_FILE:-${PAYLINK_DEPLOY_STATE_DIR}/deploy.env}` when present).
5. Resolves the API's published host port via `docker compose port api 3000` and verifies `GET /health` returns `200 {"status":"ok"}` and `GET /health/ready` returns `200 {"status":"ready","checks":{"database":"ok","broker":"ok"}}`.
6. Updates `${PAYLINK_DEPLOY_STATE_DIR}/current-tag` to `<target-tag>`.

## 2. Database Migration Safety During Rollback

- **Additive migrations (default rule):** PayLink migrations in `migrations/` are additive (new tables, nullable columns, indexes). The previous application image continues running safely against the migrated schema without dropping data.
- **Never run `docker compose down -v` during a rollback**, because `-v` deletes the `postgres-data` and `rabbitmq-data` volumes and destroys committed ledger entries and pending outbox events.
- **Destructive schema changes (if ever introduced):** Restore from a pre-deployment `pg_dump` backup before starting the previous image, or apply a forward-fix migration rather than running down-migrations on production financial tables.

## 3. Verification Record

`scripts/deploy.sh` and `scripts/rollback.sh` are exercised automatically in every CI run of **Compose smoke test**: two deployments (`ci-v1`, `ci-v2`) run from separate fresh checkout directories sharing `PAYLINK_DEPLOY_STATE_DIR`, followed by `bash scripts/rollback.sh` with no explicit tag argument, verifying `current-tag` returns to `ci-v1` and `GET /health/ready` returns `200`.
