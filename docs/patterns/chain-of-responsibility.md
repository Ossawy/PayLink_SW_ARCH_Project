# Payment checks with Chain of Responsibility

Payments checks blocking, single-payment limits, daily limits and velocity in order. The first passing implementation used conditionals in `9aedd41`. Tests in `0604c91` establish the boundary cases. The H6 refactor moves the predicates into an ordered list and stops at the first refusal.

The ordered rules are small, synchronous predicates. A separate class for each rule would add little value here. Fraud owns the decision, Accounts owns the block write and Payments owns the activity totals and rejection. The velocity block uses the caller’s transaction, so it is saved with the rejected payment.

See [the rule chain](../../src/modules/fraud-checks/domain/rules.js) and [the fraud service](../../src/modules/fraud-checks/fraud.service.js).
