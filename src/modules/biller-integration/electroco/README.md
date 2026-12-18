# ElectroCo

`electroco.adapter.js` is the same for both API versions. `v1.js` and `v2.js` know the names, the amounts and the signature of their version. Nothing from ElectroCo leaves this folder.

## What we assumed about API v2

The brief says that v2 has different field names, uses piasters and needs signed requests. It does not give the details, so we chose them:

| | v1 | v2 |
| --- | --- | --- |
| Paths | `/v1/...` | `/v2/...` |
| Our reference | `payment_ref` | `externalId` |
| Meter | `meter_no` | `meterNumber` |
| Bill amount | `bill_amount: "350.00"` | `amountPiasters: 35000` |
| Paid amount | `amount: "350.00"` | `amountPiasters: 35000` |
| Customer | `holder_name` | `customerName` |
| Result | `status`: `PAID`, `REFUSED` | `state`: `SUCCESS`, `DECLINED` |
| Receipt | `receipt_no` | `receiptNumber` |
| Error | `error_code` | `errorCode` |

Every v2 request has two headers:

- `X-Timestamp`: the time in seconds
- `X-Signature`: HMAC-SHA256, in hex, of the timestamp, the method, the path and the exact body, with a new line between them

ElectroCo refuses a missing or wrong signature, or one that is more than 5 minutes old, with 401 and `BAD_SIGNATURE`. A payment that gets this answer becomes Unknown and keeps its money held.

An amount that does not fit in whole piasters, or is above 90071992547409.91 EGP, is refused before anything is sent. The customer gets the money back.

## Settings

| Setting | Meaning |
| --- | --- |
| `ELECTROCO_VERSION` | `v1` or `v2`. Empty uses the default in `electroco.adapter.js` |
| `ELECTROCO_SIGNING_KEY` | The key for v2. Empty uses a local key that the mock also knows. Always set a secret outside development |
