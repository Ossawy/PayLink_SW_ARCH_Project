import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { cairoDateString } from '../../src/modules/reconciliation/domain/cairo-schedule.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

const describeWithDb = serverUrl ? describe : describe.skip;

describeWithDb('Hard case 7: settlement file lists a Failed payment as Paid', () => {
  let paylink;
  let billerId;

  beforeAll(async () => {
    paylink = await startPayLink({ funding: '1000.00' });
    const { rows: [biller] } = await paylink.pool.query("SELECT id FROM billers WHERE code = 'ELECTROCO'");
    billerId = biller.id;
  });

  afterAll(async () => {
    await paylink?.stop();
  });

  it('flags the discrepancy for support and leaves the finished payment state unchanged', async () => {
    await paylink.setBiller('refuse', 0);
    const inquiry = await paylink.inquire({ meterNumber: '97000001' });
    const payment = await paylink.pay(inquiry.inquiryId).expect(201);
    expect(payment.body.status).toBe('Refunded');
    const historyBefore = await paylink.statuses(payment.body.reference);
    expect(historyBefore).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Failed', 'Refunded']);

    const todayCairo = cairoDateString(new Date());
    const settlementCsv = [
      'externalReference,amount,outcome',
      `${payment.body.reference},${payment.body.billAmount},Paid`,
    ].join('\n');

    const runRes = await paylink.api.post('/admin/reconciliation/runs')
      .auth(paylink.adminToken, { type: 'bearer' })
      .send({ billerId, settlementDate: todayCairo, settlementCsv })
      .expect(201);

    const reportRes = await paylink.api.get(`/admin/reconciliation/reports/${runRes.body.id}`)
      .auth(paylink.supportToken, { type: 'bearer' })
      .expect(200);

    const flagged = reportRes.body.results.find((row) => row.resultType === 'StatusMismatch');
    expect(flagged).toBeDefined();
    expect(flagged.description).toContain(payment.body.reference);

    // Payment state and history must NOT change
    const historyAfter = await paylink.statuses(payment.body.reference);
    expect(historyAfter).toEqual(historyBefore);
    expect(await paylink.balance()).toEqual(['1000.00', '0.00']);
  });
});
