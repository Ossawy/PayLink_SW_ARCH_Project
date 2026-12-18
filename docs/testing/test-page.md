# Test page

A small web page to try the whole system by hand. It is a tool for development and for the demo, not a part of PayLink. The browser talks only to a small local server, which calls the PayLink API and the fake billers.

## Start it

You need Node.js 24 and the running Docker system.

1. Set `DEMO_PASSWORD` in `.env` to a password that you choose.
2. Start PayLink and add the demo data:

   ```sh
   docker compose up -d --wait
   docker compose run --rm demo-data
   ```

3. Start the page, and open [http://localhost:8080](http://localhost:8080):

   ```sh
   npm run ui
   ```

4. Press **Log in the demo users**.

`npm ci` is not needed, because the page uses no packages. Set `UI_PORT` to use another port. The demo data does not change an old database: if the login is refused, or there is no SMS, the database is older than the password or the phone numbers.

## What you can test

| Tab | What it does |
| --- | --- |
| Test everything | 12 checks, such as hard cases 1, 2, 3, 4, 6 and 7, roles and agent payments. Hard case 2 needs about 80 seconds. |
| Customer | Top up, see a bill, pay it, send the same payment again, and see the wallet |
| Agent | Add cash, pay for the customer, and see the commission |
| Support | The history of a payment, the SMS and push messages, and blocking a customer |
| Administrator | Compare with a settlement file, and see the fees, the limits and the audit log |
| Billers | Make a fake biller refuse, be slow, send a wrong answer, or not answer |

Hard case 5 (the SMS provider is down) needs `SIMULATED_NOTIFICATION_FAILURES`, and hard case 8 needs a new adapter, so only the automatic tests have them.

The page uses only `127.0.0.1` and the fake billers. Do not use it with real data.
