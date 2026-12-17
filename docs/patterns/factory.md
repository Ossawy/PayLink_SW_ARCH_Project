# Factory: choosing the biller adapter

This is an extra pattern. [Issue #52](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/52) covers the Adapter pattern, which makes every biller look the same. The factory answers a different question: **which adapter do we need for this payment?**

## The problem

Payments must call the right biller. An administrator can also add billers in the database, so the choice depends on data, not only on code. Without a factory, the choice ends up inside payment code.

## Without the factory

We never merged this version. It shows the problem:

```js
async function submit(biller, request) {
  if (biller.code === 'ELECTROCO') return electroCo.submitPayment(request);
  if (biller.code === 'AQUACO') return aquaCo.submitPayment(request);
  if (biller.code === 'TOPUPNET') return topUpNet.submitPayment(request);
  throw new Error('Unknown biller');
}
```

The same `if` list is needed again for inquiries and for status queries. A new biller means editing payment code in three places.

## With the factory

From `src/modules/biller-integration/core/biller-gateway.factory.js`:

```js
export class BillerGatewayFactory {
  constructor(adapters) {
    this.adapters = new Map(adapters.map((adapter) => [adapter.code, adapter]));
  }

  get(adapterCode) {
    const adapter = this.adapters.get(adapterCode);
    if (!adapter) {
      throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'BILLER_NOT_SUPPORTED', 'PayLink cannot reach this biller yet.', { adapterCode });
    }
    return adapter;
  }
}
```

Payments can then use any biller in the same way:

```js
const gateway = factory.get(service.biller.adapterCode);
const outcome = await gateway.submitPayment(request);
```

`adapterCode` comes from `billers.adapter_code` in the database. It must be exactly `ELECTROCO`, `AQUACO` or `TOPUPNET`, in capital letters. A display name such as `ElectroCo` gives `BILLER_NOT_SUPPORTED`.

The first seed data saved display names in `adapter_code`, so the factory could not find those billers. [Pull request #170](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/170) corrects the seed, and its migration `006_align_seed_adapter_codes.sql` corrects databases that already exist. The seeded billers work from that pull request on.

To add a biller, we add one folder with its adapter and list it in `biller-integration/index.js`. Payment code does not change.

## AI prompt and answer

- **Prompt:** Beshoy asked Claude Code to complete issue #12. The issue asks for a "factory that finds an adapter by its code", one stub adapter for each biller, and a clear error for an unknown code. The exact words are in the [prompt log](../prompt-log/beshoy.md).
- **Answer:** the factory above, one NestJS module for each biller, and tests for three known and four unknown codes.

## Critique

- **This is a simple factory, not the Factory Method pattern from the Gang of Four.** It does not create objects. NestJS creates each adapter once, and the factory only finds it. Some people would call it a registry.
- **It is worth it here** because inquiry, payment and status query all need the same choice. With one biller, it would be unnecessary.
- **A wrong code is found late.** If an administrator saves a wrong `adapter_code`, the error appears only when a customer uses that biller. The catalog could check the code when it is saved.
- **The adapter list is still edited by hand** in `index.js`. Automatic discovery would remove that line, but it would be harder to explain.
