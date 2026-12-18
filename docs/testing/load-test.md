# H7 load measurement

Use a disposable local stack with the real payment flow, ElectroCo mock and PostgreSQL. Confirm runtime integration in #101 first. Set `PAYLINK_API_URL` if the stack uses a different loopback port.

```text
node test/load/payments.js <ElectroCo-service-id>
```

The runner prepares 1,200 distinct funded customers and five inquiries each before the timed run. It keeps bearer tokens in memory for that run.

The run schedules 100 payments per second for 60 seconds and reports outcome counts, completed payments per second, p95 and slowest response. Record the test machine and revision. Report the measured throughput even if it misses the target.

For correctness evidence, set `PAYLINK_LOAD_DATABASE_URL` to the same disposable PostgreSQL database used by the API, such as `postgresql://paylink@127.0.0.1:5432/paylink_load`. Supply the disposable password through `PGPASSWORD`. After timing ends, the runner uses its inquiry IDs to check the persisted captures, reconcile final wallet balances and confirm each ledger movement has one audit record. It prints the correctness counts and exits with status 1 on a mismatch. Without the database setting, the runner reports performance metrics only.

**Current result** Two runs on one laptop, with the ElectroCo mock and without Docker, completed all 6,000 payments at 99.98 per second, with every correctness check passing. See the [numbers, setup and limits](../architecture-quality.md#performance) and the [saved output](results/). The [Docker Desktop run](results/2026-12-18-docker-h7.txt) on a362d6e completed 6,000 ElectroCo payments in 60.11 seconds at 99.82/s. The p95 was 1,760 ms, the slowest response was 2,384 ms, and all correctness checks passed.
