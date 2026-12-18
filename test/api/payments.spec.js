import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import pg from 'pg';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../src/shared/contracts/data-shapes.js';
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

  test('support sees the status and the history from the same moment, even when the payment finishes during the lookup', async () => {
    const { inquiryId } = await paylink.inquire();
    await paylink.setBiller('down');
    const { body: { reference } } = await paylink.pay(inquiryId);

    // The payment completes right after the first database query of the lookup.
    const query = pg.Client.prototype.query;
    let finished;
    const spy = jest.spyOn(pg.Client.prototype, 'query').mockImplementation(function (...args) {
      const result = query.apply(this, args);
      if (!finished && /FROM payments/.test(args[0]?.text ?? args[0])) {
        finished = Promise.resolve(result).then(() => paylink.applyOutcome({
          paymentReference: reference, outcome: { type: OUTCOME_TYPE.CONFIRMED }, source: OUTCOME_SOURCE.STATUS_QUERY,
        }));
        return finished.then(() => result);
      }
      return result;
    });
    let body;
    try {
      ({ body } = await support(reference));
    } finally {
      spy.mockRestore();
    }

    expect(body.status).toBe('Unknown');
    expect(body.history.at(-1).newState).toBe(body.status);
    expect((await support(reference)).body.history.at(-1).newState).toBe('Completed');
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

  test('/docs shows the answer and the errors of every endpoint', async () => {
    const { paths } = (await paylink.api.get('/docs-json')).body;
    const withoutRoles = ['/accounts/me', '/wallet', '/wallet/transactions']; // every user can use these

    for (const [path, methods] of Object.entries(paths)) {
      for (const [method, { responses, security }] of Object.entries(methods)) {
        const answer = responses[200] ?? responses[201];
        expect([method, path, answer?.content?.['application/json']?.schema]).toEqual([method, path, expect.any(Object)]);
        const errors = !security ? [] : withoutRoles.includes(path) ? ['401'] : ['401', '403'];
        expect([method, path, Object.keys(responses)]).toEqual([method, path, expect.arrayContaining(errors)]);
      }
    }
  });
});
