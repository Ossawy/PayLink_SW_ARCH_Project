# Rollback Procedure

Every deployment tags both images (`paylink-app:<sha>` and `paylink-mocks:<sha>`) with the Git commit SHA and records `.deploy/previous-tag` before switching `.deploy/current-tag`. Rolling back restarts the previous verified image tag without rebuilding.

## 1. Roll Back to the Previous Version

```sh
# Roll back automatically to .deploy/previous-tag:
bash scripts/rollback.sh

# Or roll back to a specific commit tag:
bash scripts/rollback.sh <previous-commit-sha>
```

What `scripts/rollback.sh` does:
1. Confirms `paylink-app:<target-tag>` and `paylink-mocks:<target-tag>` exist locally.
2. Runs `PAYLINK_TAG=<target-tag> docker compose up -d --no-build --wait --wait-timeout 120`.
3. Verifies `GET http://127.0.0.1:3000/health` returns `200 {"status":"ok"}`.
4. Verifies `GET http://127.0.0.1:3000/health/ready` returns `200 {"status":"ready","checks":{"database":"ok","broker":"ok"}}`.
5. Updates `.deploy/current-tag` to `<target-tag>`.

## 2. Database Migration Safety During Rollback

- **Additive migrations (default rule):** PayLink migrations in `migrations/` are additive (new tables, nullable columns, indexes). The previous application image continues running safely against the migrated schema without dropping data.
- **Never run `docker compose down -v` during a rollback**, because `-v` deletes the `postgres-data` and `rabbitmq-data` volumes and destroys committed ledger entries and pending outbox events.
- **Destructive schema changes (if ever introduced):** Restore from a pre-deployment `pg_dump` backup before starting the previous image, or apply a forward-fix migration rather than running down-migrations on production financial tables.

## 3. Verification Record

`scripts/deploy.sh` and `scripts/rollback.sh` are exercised automatically in every CI run of **Compose smoke test** (`deploy ci-v1` → `deploy ci-v2` → `rollback ci-v1` → verify `/health/ready` returns 200 and `.deploy/current-tag` equals `ci-v1`).
