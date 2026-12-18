# AI prompt log: Beshoy

Phase 2 entries. They use the format from the [main prompt log](../prompt-log.md).

## 1. Shared contracts, app skeleton and biller factory (#12)

- **Date** 2026-12-16
- **Author** Beshoy
- **Stage** Phase 2, architecture foundation
- **AI tool and model** Claude Code, Claude Opus 5.5
- **Actual prompt** "Iam beshoy21 start finish my first issue that I should make"
- **Context the tool used** Issue #12, the roadmap `docs/roadmaps/BESHOY.md`, `AGENTS.md`, and the migrations from #8
- **Summary** Claude wrote the interfaces, fakes, error format, request validation, `/docs`, biller factory, ADR-001, the Factory note and the tests. It wrote nearly all of this change.
- **Verdict** Pending Beshoy's review. Testing already led to these corrections:
  - Decorators on DTO fields built without an error but crashed on the first request. Two Babel plugins fixed it.
  - `@ApiProperty()` without a type broke `/docs` for the whole app. Every property now needs a type, and a test opens `/docs`.
  - The planned interfaces did not match the tables from #8. The wallet now returns `ledgerEntryId`, and the commission includes `policyVersion`.
  - `AccountsPort` did not match the accounts code in #145. It now returns `null` for a missing account, and includes `blocked`.
- **Associated files** `src/shared/contracts/`, `src/shared/errors/`, `src/modules/`, `src/app.module.js`, `src/app.setup.js`, `babel.config.json`, `docs/adr/ADR-001-architecture-style.md`, `docs/patterns/factory.md`
- **Pull requests** [#144](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/144), [#146](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/146), and the one that adds this entry
