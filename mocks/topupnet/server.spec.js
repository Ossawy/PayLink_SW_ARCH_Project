import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { createTopUpNetMock, signTopUpNetCallback } from './server.js';

const SECRET = 'mock-test-callback-secret';

async function waitFor(check, timeoutMs = 1500) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (await check()) return;
    await wait(10);
  }
  throw new Error('Timed out waiting for the TopUpNet mock');
}

describe('TopUpNet mock server', () => {
  let mock;
  let url;
  let receiver;
  let receiverUrl;
  let received;

  beforeAll(async () => {
    received = [];
    receiver = createServer(async (request, response) => {
      let body = '';
      for await (const chunk of request) body += chunk;
      received.push({ headers: request.headers, body });
      response.writeHead(200).end('ok');
    }).listen(0, '127.0.0.1');
    await once(receiver, 'listening');
    receiverUrl = `http://127.0.0.1:${receiver.address().port}/callback`;
    mock = createTopUpNetMock({
      delayMs: 0, callbackDelayMs: 5, callbackUrl: receiverUrl, callbackSecret: SECRET,
    }).listen(0, '127.0.0.1');
    await once(mock, 'listening');
    url = `http://127.0.0.1:${mock.address().port}`;
  });

  afterAll(() => {
    mock?.closeAllConnections();
    mock?.close();
    receiver?.closeAllConnections();
    receiver?.close();
  });

  const control = (settings) => fetch(`${url}/control`, {
    method: 'POST', body: JSON.stringify(settings),
  });

  beforeEach(async () => {
    received.length = 0;
    await control({
      mode: 'normal', delayMs: 0, callbackDelayMs: 5, callbackUrl: receiverUrl, callbackSecret: SECRET,
    });
  });

  const pay = (body) => fetch(`${url}/v1/payments`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });

  test('answers accepted before the signed success callback arrives', async () => {
    await control({ callbackDelayMs: 100 });
    const accepted = await (await pay({
      payment_reference: 'PL-MOCK-1', phone_number: '01012345678', amount: '50.00',
    })).json();
    expect(accepted).toMatchObject({
      payment_ref: 'PL-MOCK-1', status: 'ACCEPTED', provider_ref: expect.stringMatching(/^TN-/),
    });

    const before = await (await fetch(`${url}/v1/payments/PL-MOCK-1`)).json();
    expect(before.status).toBe('ACCEPTED');

    await waitFor(() => received.length === 1);
    const [callback] = received;
    expect(callback.headers['x-topupnet-signature']).toBe(signTopUpNetCallback(SECRET, callback.body));
    expect(callback.headers['x-topupnet-signature'])
      .toBe(createHmac('sha256', SECRET).update(callback.body).digest('hex'));
    const payload = JSON.parse(callback.body);
    expect(payload).toMatchObject({
      paymentReference: 'PL-MOCK-1', status: 'SUCCESS', providerReference: accepted.provider_ref,
    });
    expect(Number.isNaN(new Date(payload.occurredAt).getTime())).toBe(false);
    expect(typeof payload.eventId).toBe('string');

    const after = await (await fetch(`${url}/v1/payments/PL-MOCK-1`)).json();
    expect(after.status).toBe('SUCCEEDED');
  });

  test('sends a failed callback in fail mode', async () => {
    await control({ mode: 'fail' });
    const accepted = await (await pay({
      payment_reference: 'PL-MOCK-FAIL', phone_number: '01012345678', amount: '50.00',
    })).json();
    expect(accepted.status).toBe('ACCEPTED');

    await waitFor(() => received.length === 1);
    const payload = JSON.parse(received[0].body);
    expect(payload).toMatchObject({
      paymentReference: 'PL-MOCK-FAIL', status: 'FAILED', errorCode: 'TN-DELIVERY-FAILED',
    });
    const status = await (await fetch(`${url}/v1/payments/PL-MOCK-FAIL`)).json();
    expect(status.status).toBe('FAILED');
  });

  test('stays silent in silent mode', async () => {
    await control({ mode: 'silent' });
    const accepted = await (await pay({
      payment_reference: 'PL-MOCK-SILENT', phone_number: '01012345678', amount: '50.00',
    })).json();
    expect(accepted.status).toBe('ACCEPTED');

    await wait(60);
    expect(received).toHaveLength(0);
    const status = await (await fetch(`${url}/v1/payments/PL-MOCK-SILENT`)).json();
    expect(status.status).toBe('ACCEPTED');
  });

  test('sends the same signed callback twice in repeat mode', async () => {
    await control({ mode: 'repeat' });
    await pay({ payment_reference: 'PL-MOCK-REPEAT', phone_number: '01012345678', amount: '50.00' });

    await waitFor(() => received.length === 2);
    expect(received[0].body).toBe(received[1].body);
    expect(JSON.parse(received[0].body).eventId).toBe(JSON.parse(received[1].body).eventId);
    for (const callback of received) {
      expect(callback.headers['x-topupnet-signature']).toBe(signTopUpNetCallback(SECRET, callback.body));
    }
  });

  test('refuses immediately in refuse mode', async () => {
    await control({ mode: 'refuse' });
    const response = await pay({
      payment_reference: 'PL-MOCK-REFUSE', phone_number: '01012345678', amount: '50.00',
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      payment_ref: 'PL-MOCK-REFUSE', status: 'REFUSED', provider_ref: null, error_code: 'TN-BLOCKED',
    });
    await wait(30);
    expect(received).toHaveLength(0);
  });

  test('answers non-JSON in broken mode and drops the connection in down mode', async () => {
    await control({ mode: 'broken' });
    const broken = await pay({
      payment_reference: 'PL-MOCK-BROKEN', phone_number: '01012345678', amount: '50.00',
    });
    expect(await broken.text()).toContain('<html>');

    await control({ mode: 'down' });
    await expect(pay({
      payment_reference: 'PL-MOCK-DOWN', phone_number: '01012345678', amount: '50.00',
    })).rejects.toThrow();
  });

  test('rejects a payment without a reference and returns the same payment on retry', async () => {
    const invalid = await pay({ phone_number: '01012345678', amount: '50.00' });
    expect([invalid.status, (await invalid.json()).error_code]).toEqual([400, 'TN-INVALID-REQUEST']);

    const request = { payment_reference: 'PL-MOCK-IDEM', phone_number: '01012345678', amount: '50.00' };
    const first = await (await pay(request)).json();
    await waitFor(() => received.length === 1);
    const repeated = await (await pay(request)).json();
    expect(repeated.provider_ref).toBe(first.provider_ref);
    await wait(30);
    expect(received).toHaveLength(1);
  });

  test('answers unknown payment references with 404', async () => {
    const response = await fetch(`${url}/v1/payments/PL-MISSING`);
    expect([response.status, (await response.json()).error_code]).toEqual([404, 'TN-NOT-FOUND']);
  });
});
