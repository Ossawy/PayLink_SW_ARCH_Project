import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

const ID = '00000000-0000-4000-8000-000000000999'; // does not exist, so nothing changes
const ROLES = ['Customer', 'Agent', 'Support', 'Administrator'];

// Add your new endpoint here, with the roles that can use it.
const PROTECTED = [
  ['get', '/accounts/me', ROLES],
  ['get', '/wallet', ROLES],
  ['get', '/wallet/transactions', ROLES],
  ['post', '/wallet/top-ups', ['Customer']],
  ['post', '/agent/cash-deposits', ['Agent']],
  ['post', `/admin/accounts/${ID}/verify`, ['Administrator']],
  ['post', `/support/accounts/${ID}/block`, ['Support']],
  ['post', `/support/accounts/${ID}/unblock`, ['Support']],
  ['get', '/admin/audit-logs', ['Administrator']],
  ['post', '/admin/billers', ['Administrator']],
  ['patch', `/admin/billers/${ID}`, ['Administrator']],
  ['post', `/admin/billers/${ID}/services`, ['Administrator']],
  ['patch', `/admin/services/${ID}`, ['Administrator']],
  ['get', '/admin/fee-rules', ['Administrator']],
  ['put', `/admin/fee-rules/${ID}`, ['Administrator']],
  ['post', '/admin/promotions', ['Administrator']],
  ['get', '/admin/limit-rules', ['Administrator']],
  ['put', '/admin/limit-rules/Basic', ['Administrator']],
  ['post', '/inquiries', ['Customer', 'Agent']],
  ['post', '/payments', ['Customer']],
  ['post', '/agent/payments', ['Agent']],
  ['get', '/payments', ['Customer', 'Agent']],
  ['get', '/payments/PL-1', ['Customer', 'Agent']],
  ['get', '/support/payments/PL-1', ['Support']],
  ['get', '/support/notifications', ['Support']],
  ['post', '/admin/reconciliation/runs', ['Administrator']],
  ['get', '/admin/reconciliation/reports', ['Support', 'Administrator']],
  ['get', `/admin/reconciliation/reports/${ID}`, ['Support', 'Administrator']],
  ['post', '/admin/netco/batches/export', ['Administrator']],
  ['post', '/admin/netco/batches/results', ['Administrator']],
];
const PUBLIC = ['/health', '/health/ready', '/billers', `/billers/${ID}`];

(serverUrl ? describe : describe.skip)('who can use each endpoint', () => {
  let paylink;
  const tokens = {};

  beforeAll(async () => {
    paylink = await startPayLink();
    for (const role of ROLES) tokens[role] = await paylink.tokenOf(role);
  }, 30_000);
  afterAll(() => paylink?.stop());

  test.each(PROTECTED)('%s %s is only for %j', async (method, path, allowed) => {
    expect((await paylink.api[method](path)).status).toBe(401);
    for (const role of ROLES) {
      const { status } = await paylink.api[method](path).auth(tokens[role], { type: 'bearer' });
      expect([role, status === 403]).toEqual([role, !allowed.includes(role)]);
      expect(status).toBeLessThan(500);
    }
  });

  test.each(PUBLIC)('%s works without a login', async (path) => {
    expect([200, 404]).toContain((await paylink.api.get(path)).status);
  });
});
