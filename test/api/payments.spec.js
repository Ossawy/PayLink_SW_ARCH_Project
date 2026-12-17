import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

const bearer = { type: 'bearer' };

(serverUrl ? describe : describe.skip)('the payment endpoints', () => {
  let paylink;
  let agent;
  let supporter;

  beforeAll(async () => {
    paylink = await startPayLink();
    agent = await paylink.tokenOf('Agent');
    supporter = await paylink.tokenOf('Support');
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    await paylink.setBiller('normal');
    await paylink.newCustomer('1000.00');
  });

  const pay = async () => (await paylink.pay((await paylink.inquire()).inquiryId)).body;
  const support = (reference) => paylink.api.get(`/support/payments/${reference}`).auth(supporter, bearer);

  test('a customer sees only their own payments, the newest first', async () => {
    const first = await pay();
    const second = await pay();
    expect((await paylink.get('/payments')).body).toEqual([second, first]);

    await paylink.newCustomer('10.00');
    expect((await paylink.get('/payments')).body).toEqual([]);
    expect((await paylink.get(`/payments/${first.reference}`)).body.code).toBe('PAYMENT_NOT_FOUND');
  });

  test('an agent and the customer both see the payment that the agent made', async () => {
    const { body: { id: customerId } } = await paylink.get('/accounts/me');
    const { inquiryId } = (await paylink.api.post('/inquiries').auth(agent, bearer)
      .send({ serviceId: paylink.serviceId, inputs: { meterNumber: '12345678' } })).body;
    const { body: payment } = await paylink.api.post('/agent/payments').auth(agent, bearer)
      .set('Idempotency-Key', 'agent-1').send({ inquiryId, customerId });

    expect((await paylink.get('/payments')).body).toEqual([payment]);
    expect((await paylink.api.get('/payments').auth(agent, bearer)).body).toEqual([payment]);
  });

  test('support sees the biller and every change of a refused payment, with the reason from the biller', async () => {
    await paylink.setBiller('refuse');
    const payment = await pay();
    const { body } = await support(payment.reference);

    const { rows: [biller] } = await paylink.pool.query("SELECT id, name FROM billers WHERE code = 'ELECTROCO'");

    expect(body).toEqual({ ...payment, biller, history: expect.any(Array) });
    expect(biller.name).toBe('ElectroCo');
    expect(body.history.map((change) => change.newState)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);
    expect(body.history[3]).toMatchObject({
      previousState: 'SentToBiller', reasonCode: 'BILL_ALREADY_PAID', providerErrorCode: 'E17', createdAt: expect.any(String),
    });
  });

  test('an Unknown payment says that it is still processing', async () => {
    await paylink.setBiller('normal');
    const { inquiryId } = await paylink.inquire();
    await paylink.setBiller('down');
    const { body: { reference } } = await paylink.pay(inquiryId);

    expect((await paylink.get(`/payments/${reference}`)).body).toMatchObject({
      status: 'Unknown', reason: 'Your payment is still processing. Your money is held safely.',
    });
  });

  test('an unknown reference gives a clear message', async () => {
    const expected = { code: 'PAYMENT_NOT_FOUND', message: 'This payment does not exist.' };

    expect((await paylink.get('/payments/PL-MISSING')).body).toMatchObject(expected);
    expect((await support('PL-MISSING')).body).toMatchObject(expected);
  });

  test('/docs shows the answer and the errors of every payment endpoint', async () => {
    const { paths } = (await paylink.api.get('/docs-json')).body;

    const endpoints = [
      ['post', '/inquiries'], ['post', '/payments'], ['post', '/agent/payments'],
      ['get', '/payments'], ['get', '/payments/{reference}'], ['get', '/support/payments/{reference}'],
    ];
    for (const [method, path] of endpoints) {
      const { responses } = paths[path][method];
      expect(responses[method === 'post' ? 201 : 200].content['application/json'].schema).toBeDefined();
      expect(Object.keys(responses)).toEqual(expect.arrayContaining(['401', '403']));
    }
  });
});
