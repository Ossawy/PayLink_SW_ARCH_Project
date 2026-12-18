# H8 clean-clone payment evidence

The Docker Desktop stack ran from a fresh clone of revision [a362d6e](https://github.com/Ossawy/PayLink_SW_ARCH_Project/tree/a362d6ee80c754a54f2de7841c684c9aae6f3b4c). The manual checks used the public API through Swagger on 18 December 2026.

| Biller | Evidence | Total | Final result |
| --- | --- | --- | --- |
| ElectroCo | [Docker benchmark output](../testing/results/2026-12-18-docker-h7.txt) | 6,000 requests | 6,000 Completed |
| AquaCo | PL-5A17966A706D7219 | 422.50 EGP | Completed |
| TopUpNet | PL-CA1B314FD93954A5 | 51.00 EGP | Completed |

After the confirmed 500.00 EGP top-up, the wallet showed 500.00 EGP available and 0.00 held. After the AquaCo payment, it showed 77.50 EGP available and 0.00 held. TopUpNet initially returned SentToBiller. The subsequent GET /payments response showed Completed for both manual payments.

## AquaCo refusal and simulated SMS rehearsal

Payment `PL-BB7DB7EE2B2FF53D` returned `Refunded` after the AquaCo mock blocked the water account. The total was 422.50 EGP (420.00 EGP bill and 2.50 EGP fee). Support retrieved a matching `SMS` record with status `Delivered`.

> PayLink: payment PL-BB7DB7EE2B2FF53D failed. The water account is blocked. 422.50 EGP was returned to your wallet.

Use a disposable customer registered with a phone number for this scene. The seeded demo customer received a simulated push, while the customer with a phone number received the simulated SMS. When recording, use the customer's wallet before and after the refund and show the payment reference on both the payment and the notification.
