# Wallet API

Send an H2 bearer token with each request. The API resolves the wallet from the authenticated account. Amounts are EGP decimal strings.

| Route | Result |
| --- | --- |
| `GET /wallet` | Wallet ID, currency, available balance and held balance |
| `GET /wallet/transactions` | Latest 100 ledger entries with reference, movement type, amount, deltas, date and current source status |

A customer who adds 500.00 EGP and holds 352.50 EGP for a bill sees 147.50 EGP available and 352.50 EGP held. The balance is the sum of ledger entries. A confirmed payment captures the hold. A definitively failed payment releases the full hold, including fees. An Unknown payment keeps its hold.

Payment code calls `WalletPort` with the current transaction, payment ID, wallet ID, exact Money amount and reason. Resolve the payment state in the same transaction. Reserve while Initiated, capture once Completed, and release while Failed before moving to Refunded. Repeating an operation returns its original ledger entry ID. Each new ledger entry also writes one audit record.
