# H7 load measurement

Use a disposable local stack with the real payment flow, ElectroCo mock and PostgreSQL. Confirm runtime integration in #101 first. Set `PAYLINK_API_URL` if the stack uses a different loopback port.

```text
node test/load/prepare.js <ElectroCo-service-id> "project explanation/H7/load-manifest.json"
node test/load/payments.js "project explanation/H7/load-manifest.json"
```

The preparation script creates 1,200 distinct funded customers and five inquiries each. Run the benchmark promptly because bearer tokens expire. The manifest contains bearer tokens. Keep it in an ignored local directory and discard it after use.

The run schedules 100 payments per second for 60 seconds and reports outcome counts, completed payments per second, p95 and slowest response. Record the test machine and revision. Check for duplicate captures and negative balances in the test database before claiming the correctness target. Report the measured throughput even if it misses the target.

**Current result** Unmeasured. The H7 integration harness uses real Accounts, Wallet, Catalog, Fees, Fraud and PostgreSQL, but the runtime app on this stack still binds payment-level stand-ins. The full-stack result depends on #101. The customer status lookup used by the CLI also depends on a Payments endpoint absent from this checkout.
