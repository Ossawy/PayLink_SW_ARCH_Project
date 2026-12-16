import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

/**
 * A fake electricity company for development and tests. API v1, REST and JSON:
 *   GET  /v1/meters/:meter_no/bill
 *   POST /v1/payments               { payment_ref, meter_no, amount }
 *   GET  /v1/payments/:payment_ref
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
export function createElectroCoMock() {
  const payments = new Map();
  let mode = 'normal';
  let delayMs = 12_000;

  function bill(meterNo) {
    if (meterNo === '404') return [404, { error_code: 'E04', error_text: 'METER NOT FOUND' }];
    return [200, { meter_no: meterNo, bill_amount: '350.00', holder_name: 'Mona Ahmed' }];
  }

  // The same payment_ref always gives the first result, so a repeated request never pays twice.
  function pay({ payment_ref: ref }) {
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

  async function readJson(request) {
    let text = '';
    for await (const chunk of request) text += chunk;
    return text ? JSON.parse(text) : {};
  }

  return createServer(async (request, response) => {
    const body = await readJson(request);
    const [, version, kind, id, detail] = request.url.split('/').map(decodeURIComponent);
    const send = (status, data) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));

    if (request.url === '/control') {
      mode = body.mode ?? mode;
      delayMs = body.delayMs ?? delayMs;
      return send(200, { mode, delayMs });
    }
    if (mode === 'down') return request.socket.destroy();

    let answer = [404, { error_code: 'E00', error_text: 'UNKNOWN PATH' }];
    if (version === 'v1' && kind === 'meters' && detail === 'bill') answer = bill(id);
    if (version === 'v1' && kind === 'payments' && request.method === 'POST') answer = pay(body);
    if (version === 'v1' && kind === 'payments' && request.method === 'GET') answer = findPayment(id);

    if (mode === 'slow') await wait(delayMs);
    if (mode === 'broken') return response.writeHead(200).end('<html>Maintenance</html>');
    return send(...answer);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT ?? 4001);
  createElectroCoMock().listen(port, () => console.log(`ElectroCo mock listens on port ${port}`));
}
