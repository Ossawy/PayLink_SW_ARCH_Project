# PayLink demo video

**Watch it:** [PayLink team demo](https://drive.google.com/drive/folders/1Kh1PVo_PKDGM7mAvm4k7PTDECZnodQ2o?usp=sharing) (5:11 minutes, opens without a login)

You can repeat the scenes yourself with the [test page](testing/test-page.md) or with `/docs` in the running system.

## Script

This is the plan that the team prepared for an eight-minute recording. The final video is shorter.

| Time | Speaker | Show on screen | Say |
| --- | --- | --- | --- |
| 0:00–0:35 | **Hamza** | Project name, team roles and one payment-flow diagram | “PayLink pays bills from an EGP wallet. I’ll show the quote, then Beshoy will show what happens to the money when a biller accepts or refuses.” |
| 0:35–1:30 | **Hamza** | Demo customer wallet before payment, then ElectroCo inquiry in the [CLI supplied by H7](https://github.com/Ossawy/PayLink_SW_ARCH_Project/pull/161) | “Available is spendable. Held is reserved. The quote shows the bill, service fee and total separately. For this example, a 350.00 bill and a 2.50 fee make 352.50 EGP.” Use the amounts visible in the live quote. |
| 1:30–3:10 | **Beshoy** | Confirm the ElectroCo payment, show its reference and status history, then refresh the wallet and ledger | “PayLink reserves the full total before calling the biller. ElectroCo confirms, and the payment becomes Completed. The wallet shows the exact charge once, with no remaining hold for this payment.” Point out the reference and the ledger movement. |
| 3:10–5:20 | **Beshoy** | Second customer’s starting balance, AquaCo refusal, payment history, restored balance and simulated failure SMS | “AquaCo refused this payment. The history shows Failed, then Refunded when the hold is released. The full amount, including the fee, returns to available funds. This SMS explains the refusal.” Show the same reference on the history and notification. |
| 5:20–7:30 | **Ahmed Ali** | GitHub Actions for the demonstrated revision, build and test summary, local deployment step, running Compose services and the health response | “This workflow built and tested the revision, then deployed it on the local runner. The deployment job and the running stack show the same revision. Here is the health check, and here is the documented rollback step.” Use the prepared recording if the run takes longer than this segment. |
| 7:30–8:00 | **Hamza** | Final evidence slide with report, repo, demo revision and grading checklist | “The successful bill produced one charge. The failed bill returned its hold and notified the customer. The report links the measured tests and deployment evidence for this revision.” |
