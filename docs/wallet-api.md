# Wallet API

Send an H2 bearer token with each request. The API resolves the wallet from the authenticated account. Amounts are EGP decimal strings.

| Route | Result |
| --- | --- |
| `GET /wallet` | Wallet ID, currency, available balance and held balance |
| `GET /wallet/transactions` | Latest 100 ledger entries with reference, movement type, amount, deltas, date and current source status |
| `POST /wallet/top-ups` | Customer simulates a card deposit with `{"amount":"100.00"}`. Set `"simulateDecline":true` to record a rejection without crediting funds. |
| `POST /agent/cash-deposits` | Agent confirms a cash deposit for a customer with `{"customerId":"<uuid>","amount":"20.00"}`. |

Supply an `Idempotency-Key` header to safely retry either deposit. A different request with the same key returns 409. Rejected top-ups appear in transaction history with zero deltas. The card simulation accepts no card data.

A customer who adds 500.00 EGP and holds 352.50 EGP for a bill sees 147.50 EGP available and 352.50 EGP held. The balance is the sum of ledger entries. A confirmed payment captures the hold. A definitively failed payment releases the full hold, including fees. An Unknown payment keeps its hold.

A new payment from a saved inquiry returns `404 SERVICE_NOT_AVAILABLE` before reserving funds if its biller or service has been disabled. A retry with the original key can still return a previously created payment.

Use a bearer token for `POST /inquiries`, `POST /payments`, `POST /agent/payments` and `GET /payments/:reference`. The status route returns the payment details to the customer or the agent who initiated it. An unknown reference or a payment belonging to another account returns `404 PAYMENT_NOT_FOUND`. A status lookup does not need an `Idempotency-Key`.

Payment code calls `WalletPort` with the current transaction, payment ID, wallet ID, exact Money amount and reason. Resolve the payment state in the same transaction. Reserve while Initiated, capture once Completed, and release while Failed before moving to Refunded. Repeating an operation returns its original ledger entry ID. Each new ledger entry also writes one audit record.

For a completed agent payment, `creditCommission` verifies the agent wallet and the commission amount recorded on that payment. The wallet credits it once. Pricing determines the rate separately.
