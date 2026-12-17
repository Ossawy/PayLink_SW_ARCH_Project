import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import { afterAll, beforeAll, expect, jest, test } from '@jest/globals';
import { createElectroCoMock } from '../../../../mocks/electroco/server.js';
import { Money } from '../../../shared/money/money.js';
import { ElectroCoAdapter } from './electroco.adapter.js';
import { createV2, fromPiasters, toPiasters } from './v2.js';

// What is new in ElectroCo API v2: field names, piasters and signatures.
const signingKey = 'a-test-signing-key';
const v2 = createV2({ signingKey });
let mock;
let url;

beforeAll(async () => {
  mock = createElectroCoMock({ signingKey }).listen(0, '127.0.0.1');
  await once(mock, 'listening');
  url = `http://127.0.0.1:${mock.address().port}`;
});

afterAll(() => {
  mock.closeAllConnections();
  mock.close();
});

const send = async (path, headers, body) => {
  const response = await fetch(url + path, { method: body ? 'POST' : 'GET', headers, body });
  return { status: response.status, body: await response.json() };
};

test.each([
  ['350.00', 35000], ['0.01', 1], ['352.5', 35250], ['123456789.99', 12345678999],
  ['90071992547409.91', Number.MAX_SAFE_INTEGER],
])('%s EGP is %d piasters', (egp, piasters) => {
  expect(toPiasters(new Money(egp))).toBe(piasters);
  expect(fromPiasters(piasters).compare(new Money(egp))).toBe(0);
});

test.each(['350.005', '0.001', '350.00001'])('%s EGP has more than 2 decimals, so it is refused', (egp) => {
  expect(() => toPiasters(new Money(egp))).toThrow('2 decimals');
});

test.each(['90071992547409.92', '0', '-1.00'])('%s EGP is too large or not above zero, so it is refused', (egp) => {
  expect(() => toPiasters(new Money(egp))).toThrow('too large');
});

test.each(['90071992547409.92', '350.005'])('a payment of %s EGP is refused before anything is sent', async (egp) => {
  const adapter = new ElectroCoAdapter({ url, timeoutMs: 1000, version: 'v2', signingKey });
  const fetchSpy = jest.spyOn(globalThis, 'fetch');
  try {
    expect(await adapter.submitPayment({ paymentReference: 'PL-LARGE', accountReference: '12345678', billAmount: new Money(egp) }))
      .toMatchObject({ type: 'Refused', reasonCode: 'AMOUNT_NOT_SUPPORTED' });
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally {
    fetchSpy.mockRestore();
  }
});

test.each([350.5, 0, -100, '35000', null, undefined])('a bill of %p piasters is refused', (piasters) => {
  expect(() => fromPiasters(piasters)).toThrow('piasters');
});

test('350.00 EGP is sent as 35000 piasters, with the new names', () => {
  expect(v2.paymentBody({ paymentReference: 'PL-1', accountReference: '12345678', billAmount: new Money('350.00') }))
    .toEqual({ externalId: 'PL-1', meterNumber: '12345678', amountPiasters: 35000 });
});

test('the signature covers the time, the method, the path and the exact body', () => {
  const headers = v2.headers('POST', '/v2/payments', '{"a":1}', new Date('2026-12-18T10:00:00Z'));

  expect(headers).toEqual({
    'x-timestamp': '1797588000',
    'x-signature': createHmac('sha256', signingKey).update('1797588000\nPOST\n/v2/payments\n{"a":1}').digest('hex'),
  });
});

test('the mock accepts a valid signature, and refuses a missing, changed or old one', async () => {
  const path = '/v2/payments';
  const body = JSON.stringify({ externalId: 'PL-SIGNED', meterNumber: '12345678', amountPiasters: 35000 });
  const changed = body.replace('35000', '1');
  const signed = v2.headers('POST', path, body);
  const old = v2.headers('POST', path, body, new Date(Date.now() - 10 * 60_000));
  const refused = { status: 401, body: { errorCode: 'BAD_SIGNATURE' } };

  expect(await send(path, {}, body)).toMatchObject(refused);
  expect(await send(path, signed, changed)).toMatchObject(refused);
  expect(await send(path, old, body)).toMatchObject(refused);
  expect(await send('/v2/payments/PL-SIGNED', signed)).toMatchObject(refused);
  expect(await send('/v2/payments/PL-SIGNED', v2.headers('GET', '/v2/payments/PL-SIGNED', ''))).toMatchObject({ status: 404 });
  expect(await send(path, signed, body)).toMatchObject({ status: 200, body: { state: 'SUCCESS' } });
});

test('the mock refuses a wrong amount, so a mistake with piasters cannot hide', async () => {
  const path = '/v2/payments';
  const body = JSON.stringify({ externalId: 'PL-EGP', meterNumber: '12345678', amountPiasters: 350 });

  expect(await send(path, v2.headers('POST', path, body), body)).toMatchObject({ status: 400, body: { errorCode: 'WRONG_AMOUNT' } });
});

test('with a wrong key, no bill is shown, and a payment keeps its money held', async () => {
  const adapter = new ElectroCoAdapter({ url, timeoutMs: 1000, version: 'v2', signingKey: 'a-wrong-key' });

  await expect(adapter.inquire({ inputs: { meterNumber: '12345678' } })).rejects.toMatchObject({ code: 'BILLER_UNAVAILABLE' });
  expect(await adapter.submitPayment({ paymentReference: 'PL-2', accountReference: '12345678', billAmount: new Money('350.00') }))
    .toMatchObject({ type: 'Indeterminate' });
});

test('an unknown version stops PayLink at the start, and the message does not show the key', () => {
  expect(() => new ElectroCoAdapter({ url, timeoutMs: 1000, version: 'v3', signingKey })).toThrow(/^Unknown ElectroCo version: v3$/);
});
