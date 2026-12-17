# Fee calculation with Strategy

The same inquiry flow must price electricity, mobile top-ups, internet and promotional payments. The first implementation used a conditional per rule in commit `22d195a`. The tests in `9a09e76` describe the expected boundaries and initially failed because the pricing module was missing.

The implementation request was to follow the existing H5 plan and ship it through the feature PR workflow. The implemented refactor in `81efc93` uses a table of pricing functions. Each function takes the configured values and the bill amount. The quote operation selects the effective rule and keeps its ID and version even when a promotion waives the fee.

A class and factory for each strategy would add code to a calculation with no instance state. The function table keeps dispatch separate and preserves exact decimal calculations. The eight pricing tests passed before and after the refactor.

See [the pricing strategies](../../src/modules/fees-commissions/domain/strategies/fee-strategies.js) and [the unit tests](../../src/modules/fees-commissions/domain/fee.spec.js).
