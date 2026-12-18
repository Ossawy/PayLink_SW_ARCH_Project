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
| Correctness | H3 verified ten competing holds. H7 verified the two-payment HTTP scenario with one capture and no negative balance. Full-stack load correctness remains open. |
| Performance | Two runs on one laptop completed 6,000 of 6,000 payments at 99.98 per second, with the ElectroCo mock and without Docker. See [the results](../architecture-quality.md#performance). The Docker stack remains unmeasured. |
| Resilience | The [outage test](../../test/integration/resilience.spec.js) from #174 pays all three billers while one is down or too slow. The other two payments complete. |
| Modifiability | H7 demonstrates a fourth biller through adapter and configuration. |
| Auditability | The H7 real-wallet scenario verified every ledger entry has an audit record. System-wide audit coverage remains open. |
| Testability | The CI target is domain line coverage above 70%. Use the final merged build’s report for the submission result. |

The two focused H7 hard cases passed on PostgreSQL 17. Report final total tests and coverage after the other integrated suites land. TDD histories are in #158 for Strategy and #159 for Chain of Responsibility. Money has test and implementation commits. Confirm a genuine test, implementation and cleanup history for the third graded feature with #79.
