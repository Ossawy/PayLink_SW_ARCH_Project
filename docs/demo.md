# PayLink eight-minute demo script

**Video link** Pending recording and upload. Add the link here after checking playback while signed out. This script describes the planned recording for [H8, issue #132](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/132).

## Rehearsal setup

- Use the integrated local stack and a clean-clone run confirmed by [#108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108). Record the commit or tag used. Rehearse the AquaCo refusal and notification path once [#66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) supplies the integrated evidence.
- Prepare two disposable customers with sufficient funds, one payable ElectroCo bill and one AquaCo bill configured to refuse definitively. Use separate customer sessions so the refund scene has its own starting balance. Capture the actual bill and fee amounts during rehearsal.
- Record the deployment segment early using a successful run of the local deployment pipeline. Show its revision, deployment step and health check. A Compose smoke test alone does not satisfy this scene.
- Use demo accounts and redact credentials and access tokens. Keep wallet balances, payment references and status history large enough to read.

## Evidence to capture at rehearsal

| Scene | Keep for the recording | Check before recording |
| --- | --- | --- |
| ElectroCo success | Quote, payment reference, status history and wallet before and after | The bill plus the fee equals the quoted total. The available balance decreases by that total exactly once and the payment has no remaining hold. |
| AquaCo refusal | Starting wallet, failed and refunded history, ending wallet and simulated failure SMS | Link the refusal, released hold and notification to the same payment. The available balance returns to its starting value and the payment has no remaining hold. |
| Local deployment | Workflow run, deployed revision and health response | Match the deployed revision to the run. Use application and payment clips from the same revision. |

## Recording readiness

- **ElectroCo success rehearsal available.** H7 `e6f2aa4` verifies real login, inquiry, payment and wallet changes. Use the demonstrated stack to rehearse the CLI and capture its output. [H7 CI](https://github.com/Ossawy/PayLink_SW_ARCH_Project/actions/runs/49943948082)
- **AquaCo refusal scene pending.** Rehearse the mock refusal, hold release and simulated SMS together before recording this scene. [Payment integration #66](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/66) · [Notifications #58](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/58) · [Broker and worker integration #72](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/72)
- **Deployment scene pending.** The fresh-clone API and PostgreSQL rehearsal reached HTTP 200. Record the workflow deploying the final stack and exercising rollback when that run is available. [Deployment #108](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/108)

## Run of show

| Time | Speaker | Show on screen | Say |
| --- | --- | --- | --- |
| 0:00–0:35 | **Hamza** | Project name, team roles and one payment-flow diagram | “PayLink pays bills from an EGP wallet. I’ll show the quote, then Beshoy will show what happens to the money when a biller accepts or refuses.” |
| 0:35–1:30 | **Hamza** | Demo customer wallet before payment, then ElectroCo inquiry in the [CLI supplied by H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) | “Available is spendable. Held is reserved. The quote shows the bill, service fee and total separately. For this example, a 350.00 bill and a 2.50 fee make 352.50 EGP.” Use the amounts visible in the live quote. |
| 1:30–3:10 | **Beshoy** | Confirm the ElectroCo payment, show its reference and status history, then refresh the wallet and ledger | “PayLink reserves the full total before calling the biller. ElectroCo confirms, and the payment becomes Completed. The wallet shows the exact charge once, with no remaining hold for this payment.” Point out the reference and the ledger movement. |
| 3:10–5:20 | **Beshoy** | Second customer’s starting balance, AquaCo refusal, payment history, restored balance and simulated failure SMS | “AquaCo refused this payment. The history shows Failed, then Refunded when the hold is released. The full amount, including the fee, returns to available funds. This SMS explains the refusal.” Show the same reference on the history and notification. |
| 5:20–7:30 | **Ahmed Ali** | GitHub Actions for the demonstrated revision, build and test summary, local deployment step, running Compose services and the health response | “This workflow built and tested the revision, then deployed it on the local runner. The deployment job and the running stack show the same revision. Here is the health check, and here is the documented rollback step.” Use the prepared recording if the run takes longer than this segment. |
| 7:30–8:00 | **Hamza** | Final evidence slide with report, repo, demo revision and grading checklist | “The successful bill produced one charge. The failed bill returned its hold and notified the customer. The report links the measured tests and deployment evidence for this revision.” |

## Recording check

- Confirm the exported video is eight minutes and includes all three required scenes with readable evidence.
- Verify the balances before and after each payment and keep the failed payment’s SMS visible long enough to read.
- Open the uploaded video signed out, then add the accessible link and demonstrated revision here.
