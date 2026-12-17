import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const FIVE_MINUTES = 5 * 60;

/**
 * A fake electricity company for development and tests. API v1, REST and JSON:
 *   GET  /v1/meters/:meter_no/bill
 *   POST /v1/payments               { payment_ref, meter_no, amount }
 *   GET  /v1/payments/:payment_ref
 *
 * API v2 has the same paths under /v2, and the same payments. What is different:
 *   names       externalId, meterNumber, customerName, state (SUCCESS, DECLINED), receiptNumber, errorCode
 *   amounts     amountPiasters, a whole number: 350.00 EGP is 35000
 *   signature   X-Timestamp (seconds) and X-Signature, the HMAC-SHA256 of "timestamp\nmethod\npath\nbody"
 *
 * Change its behaviour with POST /control { "mode": "...", "delayMs": 12000 }:
 *   normal  answers immediately
 *   slow    does the work, but answers after delayMs
 *   refuse  refuses new payments
 *   broken  answers with text that is not JSON
 *   down    closes the connection without an answer
 *
 * Every meter owes 350.00 EGP, except 404, which does not exist.
 */
export function createElectroCoMock({ signingKey = 'local-electroco-signing-key' } = {}) {
  const payments = new Map();
  let mode = 'normal';
  let delayMs = 12_000;

  function bill(meterNo) {
    if (meterNo === '404') return [404, { error_code: 'E04', error_text: 'METER NOT FOUND' }];
    return [200, { meter_no: meterNo, bill_amount: '350.00', holder_name: 'Mona Ahmed' }];
  }

  // The same payment_ref always gives the first result, so a repeated request never pays twice.
  function pay(ref) {
    if (!payments.has(ref)) {
      payments.set(ref, mode === 'refuse'
        ? { payment_ref: ref, status: 'REFUSED', error_code: 'E17', error_text: 'BILL CLOSED' }
        : { payment_ref: ref, status: 'PAID', receipt_no: `EC-${payments.size + 1}` });
    }
    return [200, payments.get(ref)];
  }

  function findPayment(ref) {
    return payments.has(ref) ? [200, payments.get(ref)] : [404, { error_code: 'E05', error_text: 'PAYMENT NOT FOUND' }];
  }

  async function readText(request) {
    let text = '';
    for await (const chunk of request) text += chunk;
    return text;
  }

  function isSigned({ method, url, headers }, text) {
    const timestamp = headers['x-timestamp'] ?? '';
    const expected = createHmac('sha256', signingKey).update([timestamp, method, url, text].join('\n')).digest();
    const received = Buffer.from(headers['x-signature'] ?? '', 'hex');
    const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < FIVE_MINUTES;
    return isRecent && received.length === expected.length && timingSafeEqual(received, expected);
  }

  return createServer(async (request, response) => {
    const text = await readText(request);
    const body = text ? JSON.parse(text) : {};
    const [, version, kind, id, detail] = request.url.split('/').map(decodeURIComponent);
    const send = (status, data) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));

    if (request.url === '/control') {
      mode = body.mode ?? mode;
      delayMs = body.delayMs ?? delayMs;
      return send(200, { mode, delayMs });
    }
    if (mode === 'down') return request.socket.destroy();

    let answer = [404, { error_code: 'E00', error_text: 'UNKNOWN PATH' }];
    if (version === 'v2' && !isSigned(request, text)) {
      answer = [401, { error_code: 'BAD_SIGNATURE', error_text: 'BAD SIGNATURE' }];
    } else if (version === 'v2' && request.method === 'POST' && body.amountPiasters !== 35_000) {
      answer = [400, { error_code: 'WRONG_AMOUNT', error_text: 'WRONG AMOUNT' }];
    } else if (['v1', 'v2'].includes(version)) {
      if (kind === 'meters' && detail === 'bill') answer = bill(id);
      if (kind === 'payments') answer = request.method === 'POST' ? pay(body.payment_ref ?? body.externalId) : findPayment(id);
    }
    if (version === 'v2') answer = [answer[0], toV2(answer[1])];

    if (mode === 'slow') await wait(delayMs);
    if (mode === 'broken') return response.writeHead(200).end('<html>Maintenance</html>');
    return send(...answer);
  });
}

/** The same answer with the names and the piasters of v2. Empty fields disappear in JSON. */
function toV2(answer) {
  return {
    meterNumber: answer.meter_no,
    amountPiasters: answer.bill_amount && Number(answer.bill_amount.replace('.', '')),
    customerName: answer.holder_name,
    externalId: answer.payment_ref,
    state: { PAID: 'SUCCESS', REFUSED: 'DECLINED' }[answer.status],
    receiptNumber: answer.receipt_no,
    errorCode: answer.error_code,
    errorMessage: answer.error_text,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT ?? 4001);
  createElectroCoMock({ signingKey: process.env.ELECTROCO_SIGNING_KEY || undefined })
    .listen(port, () => console.log(`ElectroCo mock listens on port ${port}`));
}
