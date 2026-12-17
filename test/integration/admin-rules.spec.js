import { randomBytes } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { hashPassword } from '../../src/shared/auth/password.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('fee and limit administration over HTTP', () => {
  const bearer = { type: 'bearer' };
  let paylink;
  let adminToken;
  let adminId;
  let supportToken;

  async function login(identifier, password) {
    const { body } = await paylink.api.post('/auth/login').send({ identifier, password }).expect(200);
    return body.accessToken;
  }

  beforeAll(async () => {
    paylink = await startPayLink({ useRuntimeProviders: true, timeoutMs: 1000 });
    const password = randomBytes(24).toString('hex');
    const { rows: staff } = await paylink.pool.query(`
      UPDATE users SET password_hash = $1
      WHERE identifier IN ('demo-admin@example.test', 'demo-support@example.test')
      RETURNING id, identifier, role
    `, [await hashPassword(password)]);
    const admin = staff.find(({ role }) => role === 'Administrator');
    adminId = admin.id;
    adminToken = await login(admin.identifier, password);
    supportToken = await login(staff.find(({ role }) => role === 'Support').identifier, password);
  }, 30_000);

  afterAll(() => paylink?.stop());

  async function fundedCustomer(name) {
    const identifier = `${name}@example.test`;
    const password = randomBytes(24).toString('hex');
    await paylink.api.post('/auth/register').send({ identifier, password }).expect(201);
    const token = await login(identifier, password);
    await paylink.api.post('/wallet/top-ups').auth(token, bearer).send({ amount: '1200.00' }).expect(201);
    return token;
  }

  async function inquire(token) {
    const { body } = await paylink.api.post('/inquiries').auth(token, bearer)
      .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } }).expect(201);
    return body;
  }

  async function pay(token, inquiry, key) {
    const { body } = await paylink.api.post('/payments').auth(token, bearer)
      .set('Idempotency-Key', key).send({ inquiryId: inquiry.inquiryId }).expect(201);
    return body;
  }

  async function expectAudit(action, ruleId, reason) {
    const { rows } = await paylink.pool.query(`
      SELECT actor_id, reason FROM audit_logs WHERE action = $1 AND entity_reference = $2
    `, [action, ruleId]);
    expect(rows).toEqual([{ actor_id: adminId, reason }]);
  }

  test('H5 validates and versions admin fee changes, preserves old quotes and prices the next inquiry', async () => {
    const token = await fundedCustomer('fee-rule-customer');
    const original = await inquire(token);
    expect(original.serviceFee).toBe('2.50');
    const { rows: [service] } = await paylink.pool.query(
      'SELECT category_id FROM biller_services WHERE id = $1', [paylink.serviceId],
    );
    const list = (token) => paylink.api.get('/admin/fee-rules').auth(token, bearer);
    const change = (token, body) => paylink.api.put(`/admin/fee-rules/${service.category_id}`).auth(token, bearer).send(body);
    const body = { strategy: 'Fixed', values: { fee: '4.75' }, reason: 'Update electricity pricing' };
    const { body: before } = await list(adminToken).expect(200);
    const oldRule = before.find(({ category_id }) => category_id === service.category_id);
    await list(supportToken).expect(403);
    await change(supportToken, body).expect(403);
    await change(adminToken, { ...body, values: { fee: '4.751' } }).expect(400);
    expect((await list(adminToken).expect(200)).body).toEqual(before);

    const { body: saved } = await change(adminToken, body).expect(200);
    expect(saved.version).not.toBe(oldRule.version);
    expect((await list(adminToken).expect(200)).body).toContainEqual(saved);
    const { rows: [previous] } = await paylink.pool.query('SELECT effective_to FROM fee_rules WHERE id = $1', [oldRule.id]);
    expect(previous.effective_to.toISOString()).toBe(saved.effective_from);
    await expectAudit('FeeRuleUpdated', saved.id, body.reason);

    expect(await inquire(token)).toMatchObject({ serviceFee: '4.75', totalAmount: '354.75' });
    expect(await pay(token, original, 'original-fee-version'))
      .toMatchObject({ status: 'Completed', serviceFee: '2.50', totalAmount: '352.50' });
  });

  test('H6 denies invalid or unauthorized limit changes and applies an audited new limit on the next payment', async () => {
    const token = await fundedCustomer('limit-rule-customer');
    expect(await pay(token, await inquire(token), 'before-new-limit')).toMatchObject({ status: 'Completed' });
    const list = (token) => paylink.api.get('/admin/limit-rules').auth(token, bearer);
    const change = (token, body) => paylink.api.put('/admin/limit-rules/Basic').auth(token, bearer).send(body);
    const body = { dailyLimit: '600.00', minimumAmount: '5.00', maximumAmount: '10000.00', reason: 'Adjust Basic daily cap' };
    const { body: before } = await list(adminToken).expect(200);
    const oldRule = before.find(({ verification_level }) => verification_level === 'Basic');
    await list(supportToken).expect(403);
    await change(supportToken, body).expect(403);
    await change(adminToken, { ...body, minimumAmount: '10001.00' }).expect(400);
    expect((await list(adminToken).expect(200)).body).toEqual(before);

    const { body: saved } = await change(adminToken, body).expect(200);
    expect(saved.version).not.toBe(oldRule.version);
    expect((await list(adminToken).expect(200)).body).toContainEqual(saved);
    const { rows: [previous] } = await paylink.pool.query('SELECT effective_to FROM limit_rules WHERE id = $1', [oldRule.id]);
    expect(previous.effective_to.toISOString()).toBe(saved.effective_from);
    await expectAudit('LimitRuleUpdated', saved.id, body.reason);

    const { body: beforeRefusal } = await paylink.api.get('/wallet').auth(token, bearer).expect(200);
    expect(await pay(token, await inquire(token), 'after-new-limit'))
      .toMatchObject({ status: 'Rejected', reason: 'The payment would exceed your daily limit.' });
    expect((await paylink.api.get('/wallet').auth(token, bearer).expect(200)).body).toEqual(beforeRefusal);
  });
});
