# Testing and verification

## Hard cases

| Case | Current evidence |
| --- | --- |
| 1 • Duplicate payment | Existing HTTP integration spec |
| 2 • Slow ElectroCo | Existing HTTP integration spec |
| 3 • AquaCo refusal and notification | [Test](../../test/hard-cases/hc-03-biller-refusal.spec.js) from #174: the payment is Failed and then Refunded, the money goes back once, and the SMS shows the reason. |
| 4 • Competing wallet debits | H7 passes through HTTP and real PostgreSQL wallet. One payment completed, one was rejected and all three ledger entries had audit records. |
| 5 • SMS outage | [Test](../../test/hard-cases/hc-05-sms-down.spec.js): the payment is Completed, and the SMS is retried 3 times and marked Undelivered. |
| 6 • Duplicate TopUpNet callback | [Test](../../test/hard-cases/hc-06-duplicate-callback.spec.js): two callbacks, one after the other or at the same moment, complete the payment once. |
| 7 • Paid settlement on a failed payment | [Test](../../test/hard-cases/hc-07-settlement-difference.spec.js): the difference is flagged for support and the payment does not change. |
| 8 • New biller | H7 passes with a fourth adapter and catalog registration. No payment implementation changes were needed. |

## Quality targets

| Target | Evidence |
| --- | --- |
| Correctness | H3 verified ten competing holds. H7 verified the two-payment HTTP scenario with one capture and no negative balance. The Docker run found zero double charges, incorrect captures or negative balances. |
| Performance | Two runs on one laptop completed 6,000 of 6,000 payments at 99.98 per second, with the ElectroCo mock and without Docker. See [the results](../architecture-quality.md#performance). The [Docker Desktop run](../testing/results/2026-12-18-docker-h7.txt) completed 6,000 ElectroCo payments at 99.82/s with zero errors. The p95 was 1,760 ms and the slowest response was 2,384 ms. |
| Resilience | The [outage test](../../test/integration/resilience.spec.js) from #174 pays all three billers while one is down or too slow. The other two payments complete. |
| Modifiability | H7 demonstrates a fourth biller through adapter and configuration. |
| Auditability | The H7 real-wallet scenario verified every ledger entry has an audit record. The Docker run found no mismatches in 13,200 checked ledger movements. |
| Testability | The CI target is domain line coverage above 70%. Use the final merged build’s report for the submission result. |

On a362d6e, all eight hard cases and 520 tests in 67 suites passed. Configured line coverage was 96.35%. [CI results](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50331334891/job/155259477168) · [Payment State TDD](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/148) · [Fee Strategy TDD](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/158) · [Fraud Chain TDD](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/159).
