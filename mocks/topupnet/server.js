import { createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

/**
 * A fake mobile top-up biller for development and tests. REST and JSON:
 *   POST /v1/payments        { payment_reference, phone_number, amount }
 *   GET  /v1/payments/:ref
 *
 * A normal payment answers "ACCEPTED" first and later sends a signed callback:
 *   POST <callbackUrl>       { eventId, paymentReference, status, providerReference, errorCode?, occurredAt }
 *   header x-topupnet-signature: hex HMAC-SHA256 of the exact JSON body using callbackSecret.
 *
 * POST /control { mode, delayMs, callbackDelayMs, callbackUrl, callbackSecret }:
 *   normal   accepted, then success callback
 *   fail     accepted, then failed callback
 *   silent   accepted, never sends the callback
 *   repeat   accepted, then sends the same success callback twice
 *   refuse   refuses immediately with TN-BLOCKED
 *   broken   answers with text that is not JSON
 *   down     closes the connection without an answer
 */
export function signTopUpNetCallback(secret, body) {
  return createHmac('sha256', secret).update(body, 'utf8').digest('hex');
}

export function createTopUpNetMock({
  delayMs = 0, callbackDelayMs = 500, callbackUrl, callbackSecret = 'local-topupnet-callback-secret',
} = {}) {
  const payments = new Map();
  let mode = 'normal';
  let answerDelayMs = delayMs;
  let callbackDelay = callbackDelayMs;
  let notifyUrl = callbackUrl;
  let secret = callbackSecret;
  let sequence = 0;

  function payloadFor(payment, status) {
    return {
      eventId: `tn-event-${randomUUID()}`,
      paymentReference: payment.payment_ref,
      status: status === 'FAILED' ? 'FAILED' : 'SUCCESS',
      providerReference: payment.provider_ref,
      ...(status === 'FAILED' ? { errorCode: 'TN-DELIVERY-FAILED' } : {}),
      occurredAt: new Date().toISOString(),
    };
  }

  async function deliver(url, body) {
    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-topupnet-signature': signTopUpNetCallback(secret, body) },
        body,
      });
    } catch {
      // The mock ignores callback failures; tests inspect the receiver directly.
    }
  }

  function schedule(payment) {
    if (!notifyUrl || mode === 'silent') return;
    const finalStatus = mode === 'fail' ? 'FAILED' : 'SUCCEEDED';
    const copies = mode === 'repeat' ? 2 : 1;
    wait(callbackDelay).then(async () => {
      if (!payments.has(payment.payment_ref)) return;
      payment.status = finalStatus;
      if (finalStatus === 'FAILED') {
        payment.error_code = 'TN-DELIVERY-FAILED';
        payment.error_text = 'THE MOBILE TOP-UP COULD NOT BE DELIVERED';
      }
      const body = JSON.stringify(payloadFor(payment, finalStatus === 'FAILED' ? 'FAILED' : 'SUCCESS'));
      for (let copy = 0; copy < copies; copy += 1) {
        await deliver(notifyUrl, body);
      }
    });
  }

  function paymentResponse(payment) {
    return {
      payment_ref: payment.payment_ref, status: payment.status, provider_ref: payment.provider_ref,
      ...(payment.error_code ? { error_code: payment.error_code, error_text: payment.error_text } : {}),
    };
  }

  function pay(body) {
    const paymentReference = body?.payment_reference;
    if (typeof paymentReference !== 'string' || !paymentReference) {
      return [400, { error_code: 'TN-INVALID-REQUEST', error_text: 'PAYMENT REFERENCE IS REQUIRED' }];
    }
    if (payments.has(paymentReference)) return [200, paymentResponse(payments.get(paymentReference))];
    if (mode === 'refuse') {
      const refused = {
        payment_ref: paymentReference, status: 'REFUSED', provider_ref: null,
        error_code: 'TN-BLOCKED', error_text: 'OPERATOR BLOCKED THIS TOP-UP',
      };
      payments.set(paymentReference, refused);
      return [200, paymentResponse(refused)];
    }
    sequence += 1;
    const payment = {
      payment_ref: paymentReference, status: 'ACCEPTED', provider_ref: `TN-${sequence}`,
      phone_number: body.phone_number, amount: body.amount,
    };
    payments.set(paymentReference, payment);
    schedule(payment);
    return [200, paymentResponse(payment)];
  }

  async function readJson(request) {
    let text = '';
    for await (const chunk of request) text += chunk;
    if (!text) return {};
    try { return JSON.parse(text); } catch { return {}; }
  }

  return createServer(async (request, response) => {
    const body = await readJson(request);
    const [, version, kind, ref] = request.url.split('?')[0].split('/').map(decodeURIComponent);
    const send = (status, data) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));

    if (request.url === '/control' && request.method === 'POST') {
      mode = body.mode ?? mode;
      answerDelayMs = body.delayMs ?? answerDelayMs;
      callbackDelay = body.callbackDelayMs ?? callbackDelay;
      notifyUrl = body.callbackUrl ?? notifyUrl;
      secret = body.callbackSecret ?? secret;
      return send(200, { mode, delayMs: answerDelayMs, callbackDelayMs: callbackDelay, callbackUrl: notifyUrl });
    }
    if (mode === 'down') return request.socket.destroy();
    if (answerDelayMs > 0) await wait(answerDelayMs);
    if (mode === 'broken') return response.writeHead(200).end('<html>Maintenance</html>');

    if (version === 'v1' && kind === 'payments' && request.method === 'POST') return send(...pay(body));
    if (version === 'v1' && kind === 'payments' && request.method === 'GET') {
      return payments.has(ref)
        ? send(200, paymentResponse(payments.get(ref)))
        : send(404, { error_code: 'TN-NOT-FOUND', error_text: 'PAYMENT NOT FOUND' });
    }
    return send(404, { error_code: 'TN-UNKNOWN-PATH', error_text: 'UNKNOWN PATH' });
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.TOPUPNET_PORT ?? 4003);
  createTopUpNetMock({
    callbackUrl: process.env.TOPUPNET_CALLBACK_URL,
    callbackSecret: process.env.TOPUPNET_CALLBACK_SECRET ?? 'local-topupnet-callback-secret',
  }).listen(port, () => console.log(`TopUpNet mock listens on port ${port}`));
}
