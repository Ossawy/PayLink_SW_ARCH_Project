import { once } from 'node:events';
import { createServer } from 'node:http';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { createUiServer } from '../../scripts/ui/server.js';

// The test page (npm run ui) with a fake PayLink and a fake biller behind it.
const open = [];
async function listen(server) {
  open.push(server.listen(0, '127.0.0.1'));
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}
const echo = () => createServer(async (request, response) => {
  let body = '';
  for await (const part of request) body += part;
  response.writeHead(request.url === '/refused' ? 403 : 200, { 'content-type': 'application/json' })
    .end(JSON.stringify({ accessToken: 'a-token', method: request.method, url: request.url, login: request.headers.authorization, key: request.headers['idempotency-key'], body }));
});
let ui;
let uiWithoutPassword;

beforeAll(async () => {
  const apiUrl = await listen(echo());
  const mockUrls = { electroco: await listen(echo()), aquaco: 'http://127.0.0.1:1' };
  ui = await listen(createUiServer({ apiUrl, mockUrls, demoPassword: 'a-test-password' }));
  uiWithoutPassword = await listen(createUiServer({ apiUrl, mockUrls }));
});
afterAll(() => {
  for (const server of open) {
    server.closeAllConnections();
    server.close();
  }
});

const get = async (url, options) => {
  const response = await fetch(url, options);
  return { status: response.status, body: await response.json() };
};

test.each([['/', 'PayLink test page'], ['/app.js', 'import'], ['/checks.js', 'CHECKS']])('%s is a file of the page', async (path, text) => {
  const response = await fetch(ui + path);

  expect(response.status).toBe(200);
  expect(await response.text()).toContain(text);
});

test('/api goes to PayLink with the method, the login, the body and the status', async () => {
  const request = { method: 'POST', headers: { authorization: 'Bearer x', 'idempotency-key': 'k-1' }, body: '{"a":1}' };

  expect(await get(`${ui}/api/payments?limit=1`, request))
    .toMatchObject({ status: 200, body: { method: 'POST', url: '/payments?limit=1', login: 'Bearer x', key: 'k-1', body: '{"a":1}' } });
  expect((await get(`${ui}/api/refused`)).status).toBe(403);
  expect((await get(`${ui}/api//other.example/x`)).status).toBe(400); // never to another address
});

test('/mocks changes a biller, and a biller that is not running gives a clear message', async () => {
  expect((await get(`${ui}/mocks/electroco`, { method: 'POST', body: '{}' })).body).toMatchObject({ url: '/control' });
  expect(await get(`${ui}/mocks/aquaco`, { method: 'POST', body: '{}' }))
    .toMatchObject({ status: 502, body: { message: expect.stringContaining('Nothing answers') } });
  expect((await get(`${ui}/mocks/other`, { method: 'POST', body: '{}' })).status).toBe(404);
});

test('the demo login gives a token for each role, and needs DEMO_PASSWORD', async () => {
  expect((await get(`${ui}/demo-login`, { method: 'POST' })).body)
    .toEqual({ customer: 'a-token', agent: 'a-token', support: 'a-token', admin: 'a-token' });
  expect((await get(`${uiWithoutPassword}/demo-login`, { method: 'POST' })).status).toBe(400);
});
