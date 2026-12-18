import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

/**
 * A small page to test PayLink by hand: npm run ui
 *
 * It is a tool for development, not a part of PayLink. The browser talks only to this server:
 *   /api/...          goes to the PayLink API
 *   /mocks/<name>     changes how a fake biller behaves
 *   /demo-login       logs in the four demo users with DEMO_PASSWORD
 */
const FILES = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/checks.js': ['checks.js', 'text/javascript'],
};
const HEADERS = ['authorization', 'content-type', 'idempotency-key']; // what PayLink needs from the browser
const DEMO_USERS = { customer: 'demo-customer', agent: 'demo-agent', support: 'demo-support', admin: 'demo-admin' };

export function createUiServer({ apiUrl, mockUrls, demoPassword }) {
  const send = (response, status, body) => response
    .writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));

  /** The address always comes from the settings. Only the path can come from the browser. */
  async function forward(request, response, baseUrl, path) {
    const base = new URL(baseUrl);
    const target = new URL(path, base);
    if (target.origin !== base.origin) return send(response, 400, { message: 'This address is not allowed.' });

    const headers = {};
    for (const name of HEADERS) if (request.headers[name]) headers[name] = request.headers[name];
    let body = '';
    for await (const part of request.setEncoding('utf8')) body += part;
    try {
      const answer = await fetch(target, { method: request.method, headers, body: body || undefined, redirect: 'error' });
      return response.writeHead(answer.status, { 'content-type': 'application/json' }).end(await answer.text());
    } catch {
      return send(response, 502, { message: `Nothing answers on ${base.host}. Is it running?` });
    }
  }

  async function demoLogin(response) {
    if (!demoPassword) {
      return send(response, 400, { message: 'Set DEMO_PASSWORD in .env, add the demo data, and start this page again.' });
    }
    const tokens = {};
    for (const [role, name] of Object.entries(DEMO_USERS)) {
      const answer = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ identifier: `${name}@example.test`, password: demoPassword }),
      });
      const body = await answer.json();
      if (!answer.ok) {
        return send(response, answer.status, { message: `${name}: ${body.message}. Did you add the demo data with this password?` });
      }
      tokens[role] = body.accessToken;
    }
    return send(response, 200, tokens);
  }

  return createServer(async (request, response) => {
    const { pathname, search } = new URL(request.url, 'http://localhost');
    try {
      if (FILES[pathname]) {
        const [file, type] = FILES[pathname];
        const content = await readFile(new URL(file, import.meta.url));
        return response.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }).end(content);
      }
      if (pathname === '/demo-login' && request.method === 'POST') return await demoLogin(response);
      if (pathname.startsWith('/api/')) return await forward(request, response, apiUrl, pathname.slice(4) + search);
      const mockUrl = mockUrls[pathname.replace('/mocks/', '')];
      if (mockUrl && request.method === 'POST') return await forward(request, response, mockUrl, '/control');
      return send(response, 404, { message: 'Not found' });
    } catch {
      return send(response, 502, { message: 'The PayLink API does not answer. Is it running?' });
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { env } = process;
  const port = Number(env.UI_PORT || 8080);
  createUiServer({
    apiUrl: env.PAYLINK_API_URL || `http://127.0.0.1:${env.API_PORT || 3000}`,
    mockUrls: {
      electroco: `http://127.0.0.1:${env.ELECTROCO_PORT || 4001}`,
      aquaco: `http://127.0.0.1:${env.AQUACO_PORT || 4002}`,
      topupnet: `http://127.0.0.1:${env.TOPUPNET_PORT || 4003}`,
    },
    demoPassword: env.DEMO_PASSWORD,
  }).listen(port, '127.0.0.1', () => console.log(`PayLink test page: http://localhost:${port}`));
}
