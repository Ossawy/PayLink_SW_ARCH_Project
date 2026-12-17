# Adapter pattern: one biller interface, three biller formats

## 1. Problem

PayLink talks to billers with different protocols: ElectroCo uses REST and JSON, AquaCo uses SOAP-style XML with slower answers, and TopUpNet accepts a payment first and reports the result later. Payment Processing must not know any of those formats or field names. Adding a biller should add an adapter, not branches in payment code.

## 2. Code before

The first version of `src/modules/biller-integration/aquaco/aquaco.adapter.js` (commit `be0cf28`) extended `NotConnectedAdapter`, so water payments were refused as unavailable. The previous commit `df26537` added failing contract tests first. A minimal string-matching adapter then proved the interface, before being replaced by a real XML parser.

## 3. AI prompt and answer

Prompt used while building this slice:

> Implement the AquaCo `BillerGateway` adapter with `fast-xml-parser`: inquiry, payment and status. Map AquaCo error codes to clear customer messages, apply the configured timeout, return `Indeterminate` for timeouts and broken XML, and keep all XML and AquaCo names inside `biller-integration/aquaco/`.

The AI suggested a regex-based XML reader and returning `Refused` with the raw provider error code. I rejected both: regex parsing breaks on nested or unexpected XML, and provider codes should stay support metadata, not customer text.

## 4. Critique

- The simple version (`be0cf28`) passed happy-path tests but threw on connection errors instead of returning `Indeterminate`; that would have turned an unknown biller result into a failed request. The final adapter wraps fetch and parsing and returns `Indeterminate` so funds stay held.
- The final adapter uses `XMLParser` with `parseTagValue: false`, keeping amounts as strings until `Money` validates them, and checks that a response belongs to the same `paymentReference`.
- AquaCo error codes are translated to PayLink codes and customer messages in one table inside the AquaCo folder. Payment Processing still only sees `Refused` and `customerMessage`.
- Timeouts are applied with `AbortSignal.timeout(timeoutMs)` from configuration (`BILLER_TIMEOUT_MS`).

## 5. Final code

- `mocks/aquaco/server.js` provides the XML mock with configurable delay, refusal, broken XML and down modes.
- `src/modules/biller-integration/aquaco/aquaco.adapter.js` implements `inquire`, `submitPayment` and `queryStatus` behind `BillerGateway`.
- `src/modules/biller-integration/aquaco/index.js` builds the adapter from `AQUACO_URL` and `BILLER_TIMEOUT_MS`.
- `src/modules/biller-integration/aquaco/aquaco.adapter.spec.js` and `mocks/aquaco/server.spec.js` cover success, refusal, amount above bill, timeout, broken XML and missing account.
- `test/integration/aquaco-payment.spec.js` exercises a water payment and refusal through the real API and database. Payment Processing contains no AquaCo or XML code.

## 6. Asynchronous example: TopUpNet (#54)

### Problem

TopUpNet answers `ACCEPTED` before the mobile operator confirms the top-up, then sends the result to `POST /callbacks/topupnet` signed with an HMAC-SHA256 header. "Accepted" must never complete a payment, a repeated callback must not charge twice, and a callback that never arrives must become `Unknown` with the money still held.

### Code before

Commit `7269389` added failing mock, adapter, callback, integration and HC-06 tests first. The old `TopUpNetAdapter` extended `NotConnectedAdapter`, so every top-up call failed as unavailable. There was no callback endpoint and no receipt table constraint for one canonical callback per payment.

### AI prompt and answer

> Implement the TopUpNet `BillerGateway` adapter, a mock server with fail/silent/repeat switches and signed callbacks, and the callback endpoint. Verify the exact raw HTTP body with HMAC-SHA256, save every receipt, pass only the first valid result to `applyOutcome`, and keep unknown or timed-out answers `Indeterminate`.

The AI first suggested checking the signature over `JSON.stringify(request.body)`. I rejected that because reserialising can change whitespace or key order and reject valid callbacks; the app enables Nest `rawBody: true` and verifies the exact bytes received.

### Critique

- The adapter translates `ACCEPTED` to `Accepted`, never `Confirmed`. Payment Processing leaves the payment `SentToBiller` until a final outcome arrives.
- `POST /callbacks/topupnet` records receipts even for bad signatures, invalid payloads, unknown payments and duplicates, so support can inspect every attempt.
- Migration `006_callback-deduplication.sql` adds a partial unique index so only one receipt per payment is canonical. Repeated callbacks, including two sent at the same moment, are recorded as `Duplicate` and never reach `applyOutcome` twice.
- The existing `PaymentJobs` deadline already moves silent `SentToBiller` payments to `Unknown` after `PAYMENT_RESULT_DEADLINE_SECONDS`, then the re-query command asks TopUpNet for status without sending the top-up again.
- All protocol fields, error code translations and signature verification stay inside `topupnet/` and `callbacks/`.

### Final code

- `mocks/topupnet/server.js` answers REST/JSON payments and status queries, signs callbacks with HMAC-SHA256, and has normal, fail, silent, repeat, refuse, broken and down modes with configurable delays.
- `src/modules/biller-integration/topupnet/topupnet.adapter.js` implements `inquire` for a chosen amount, `submitPayment`, `queryStatus` and timeout handling.
- `src/modules/biller-integration/callbacks/` receives `POST /callbacks/topupnet`, verifies signatures over the raw body, stores every receipt in `biller_callbacks`, and forwards only the first valid result to `PAYMENT_OUTCOME_PORT`.
- `migrations/006_callback-deduplication.sql` enforces one canonical callback per payment in PostgreSQL.
- Tests: `mocks/topupnet/server.spec.js`, `topupnet.adapter.spec.js`, `callback.service.spec.js`, `test/integration/topupnet-payment.spec.js` and `test/hard-cases/hc-06-duplicate-callback.spec.js` cover accepted, refusal, timeout, status, signed/unsigned/unmatched/duplicate callbacks, the silence deadline and hard case 6.
