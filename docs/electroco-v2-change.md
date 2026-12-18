# ElectroCo API v2: only ElectroCo changed

ElectroCo announced a new API: new field names, amounts in piasters, and a signature on every request. This page proves that only the ElectroCo integration and its mock changed.

## The proof

The tag [`pre-electroco-v2`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/pre-electroco-v2) is `main` right before the change, with all 8 hard cases passing. The tag [`electroco-v2`](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/electroco-v2) is the merge of [#173](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/173). Nothing else was merged between them.

```powershell
git diff --stat pre-electroco-v2 electroco-v2
```

```text
 mocks/electroco/server.js                                          |  56 ++++++++++++---
 src/modules/biller-integration/electroco/README.md                 |  35 ++++++++++
 src/modules/biller-integration/electroco/electroco-v2.spec.js      | 110 ++++++++++++++++++++++++++++++
 src/modules/biller-integration/electroco/electroco.adapter.js      |  66 +++++++++++-------
 src/modules/biller-integration/electroco/electroco.adapter.spec.js | 128 ++++++++++++++++++-----------------
 src/modules/biller-integration/electroco/index.js                  |   2 +
 src/modules/biller-integration/electroco/v1.js                     |  22 ++++++
 src/modules/biller-integration/electroco/v2.js                     |  42 ++++++++++++
 8 files changed, 363 insertions(+), 98 deletions(-)
```

All 8 files are in `src/modules/biller-integration/electroco/` or `mocks/electroco/`.

## What changed

| File | Change |
| --- | --- |
| `electroco.adapter.js` | Works with both versions. v2 is the default. |
| `v1.js` | The old names and amounts in EGP, moved out of the adapter |
| `v2.js` | The new names, the change between EGP and piasters, and the signature |
| `index.js` | Reads the version and the signing key from the settings |
| `README.md` | What we assumed about v2, because the brief does not give the names or the signing method |
| `electroco.adapter.spec.js`, `electroco-v2.spec.js` | The same contract tests for v1 and v2, and new tests for v2 |
| `mocks/electroco/server.js` | Offers v1 and v2. It refuses a wrong signature and a wrong amount. |

## Why the other modules did not change

- **Payments** know only the `BillerGateway` interface: `inquire`, `submitPayment` and `queryStatus`. The [Adapter](patterns/adapter.md) translates ElectroCo's words into PayLink's words.
- **Amounts** stay in EGP as `Money`. Only `v2.js` changes 350.00 EGP to 35000 piasters and back.
- **The signature** is added inside the adapter, so no other module sees the key.
- **The settings** `ELECTROCO_VERSION` and `ELECTROCO_SIGNING_KEY` were added before the first tag, so no settings file or Compose file had to change.
- **AquaCo and TopUpNet** have their own adapters, so their code and tests are the same as before.

We prepared the settings early on purpose. The signing key of the mock was also added to `compose.yaml` before the first tag, in [#174](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/174). Without it, the mock could not check a key that is not the default.

## Tests

All of these results are from [this CI run](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/50326285064) on the tag `electroco-v2`, with v2 as the default:

- All 502 tests pass, with all 8 hard cases.
- The AquaCo and TopUpNet tests pass, and no test of another module was changed.
- In the running Docker system, a bill of 350.00 EGP was found, paid and confirmed by a status query. The API and the mock used the same key, which was not the default one.

## Limits

- The v2 names and the signing method are our assumption. If the real API is different, `v2.js` must change.
- In Docker, CI pays only an ElectroCo bill. AquaCo and TopUpNet payments are tested through the real API and database, but not in the Docker system.

## How to go back

Set `ELECTROCO_VERSION=v1` and restart the API. No code change is needed.
