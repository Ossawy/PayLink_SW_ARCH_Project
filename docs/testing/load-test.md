# H7 load measurement

Use a disposable local stack with the real payment flow, ElectroCo mock and PostgreSQL. Confirm runtime integration in #101 first. Set `PAYLINK_API_URL` if the stack uses a different loopback port.

```text
node test/load/prepare.js <ElectroCo-service-id> "project explanation/H7/load-manifest.json"
node test/load/payments.js "project explanation/H7/load-manifest.json"
```

The preparation script creates 1,200 distinct funded customers and five inquiries each. Run the benchmark promptly because bearer tokens expire. The manifest contains bearer tokens. Keep it in an ignored local directory and discard it after use.

The run schedules 100 payments per second for 60 seconds and reports outcome counts, completed payments per second, p95 and slowest response. Record the test machine and revision. Check for duplicate captures and negative balances in the test database before claiming the correctness target. Report the measured throughput even if it misses the target.

**Current result** Unmeasured. The authenticated ElectroCo verification runs from login and wallet funding through inquiry, payment and status lookup with the runtime Accounts, Wallet, Catalog, Fees and Fraud providers on PostgreSQL. The full-stack benchmark still depends on the integrated stack and biller work in #101.
