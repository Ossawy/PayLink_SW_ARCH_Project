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
