# Design patterns in PayLink

Each pattern solves a real problem in our code. Every note shows the problem, the code before, the AI prompt and answer, our critique, and the final code.

| Pattern | Problem it solves | Folder | Owner | Note |
| --- | --- | --- | --- | --- |
| Strategy | Each service category has its own fee rule: fixed, percentage or tiered | [`fees-commissions/domain/strategies/`](../../src/modules/fees-commissions/domain/strategies/) | Hamza | [strategy.md](strategy.md) |
| Chain of Responsibility | A payment passes several checks in a fixed order, and the first refusal wins | [`fraud-checks/domain/`](../../src/modules/fraud-checks/domain/) | Hamza | [chain-of-responsibility.md](chain-of-responsibility.md) |
| State | Only 9 changes between the 8 payment statuses are allowed | [`payment-processing/domain/states/`](../../src/modules/payment-processing/domain/states/) | Beshoy | state.md, in #153 |
| Command | An Unknown payment is asked about again after 1, 5 and 15 minutes, also after a restart | [`payment-processing/application/commands/`](../../src/modules/payment-processing/application/commands/) | Beshoy | [command.md](command.md) |
| Factory | Payments must find the right biller adapter from data in the database | [`biller-integration/core/`](../../src/modules/biller-integration/core/) | Beshoy | [factory.md](factory.md) |
| Adapter | Three billers speak JSON, XML and callbacks, but payments see one interface | [`biller-integration/electroco/`](../../src/modules/biller-integration/electroco/), [`aquaco/`](../../src/modules/biller-integration/aquaco/), [`topupnet/`](../../src/modules/biller-integration/topupnet/) | Ahmed Ali | adapter.md, in #167 to #169 |
| Observer | A finished payment must send SMS and push without payments knowing about notifications | `shared/events/` and `notifications/application/`, in #169 | Ahmed Ali | observer.md, in #169 |

Four notes are in `main`. The State, Adapter and Observer notes arrive with their pull requests. Then the links in this table must point to the files.

## Review of the critiques

Beshoy read every note and checked that the critique shows our own judgement, not only a description of the code.

| Note | Real judgement | What is missing |
| --- | --- | --- |
| Strategy | Yes. It rejects one class for each strategy, because the rules keep no state. It explains why the quote keeps the rule version. | The AI prompt was not saved word for word. The note says so honestly, but the prompt is a required part. |
| Chain of Responsibility | Yes. It rejects a linked object for each check, and it describes a real bug: the sixth attempt escaped the block. | Same as Strategy: no saved prompt. |
| State | Yes. It says that a table of allowed changes would be shorter, and that the database lock, not the classes, stops two requests at once. | Beshoy's own verdict in the prompt log. |
| Command | Yes. It says that the simple version was already correct, and that one attempt can be lost if PayLink stops. | Beshoy's own verdict in the prompt log. |
| Factory | Yes. It says that this is a simple factory, not Factory Method, and that a wrong adapter code is found late. | Beshoy's own verdict in the prompt log. |
| Adapter | Yes. It rejects the AI's regex XML parser and showing raw biller codes to customers. | Most bullets describe the final code. One more limit would help, such as the cost of a fourth format. |
| Observer | Yes. It rejects waiting for the subscribers inside the payment, and explains why the event is sent only after commit. | Nothing important. |

Every note has a critique with real judgement. The weakest point is the missing prompts in Strategy and Chain of Responsibility.
