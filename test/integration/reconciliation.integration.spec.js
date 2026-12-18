import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { cairoDateString } from '../../src/modules/reconciliation/domain/cairo-schedule.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

const describeWithDb = serverUrl ? describe : describe.skip;

describeWithDb('Reconciliation integration with PostgreSQL and Payment Processing', () => {
  let paylink;
  let billerId;
  let todayCairo;

  beforeAll(async () => {
    paylink = await startPayLink({ funding: '2000.00', timeoutMs: 80 });
    const { rows: [biller] } = await paylink.pool.query("SELECT id FROM billers WHERE code = 'ELECTROCO'");
    billerId = biller.id;
    todayCairo = cairoDateString(new Date());
  });

  afterAll(async () => {
    await paylink?.stop();
  });

  it('resolves Unknown payments listed as Paid to Completed and Unknown payments missing from final file to Refunded', async () => {
    const inq1 = await paylink.inquire({ meterNumber: '91000001' });
    const inq2 = await paylink.inquire({ meterNumber: '91000002' });

    await paylink.setBiller('slow', 300);
    const pay1 = await paylink.pay(inq1.inquiryId).expect(201);
    expect(pay1.body.status).toBe('Unknown');

    const pay2 = await paylink.pay(inq2.inquiryId).expect(201);
    expect(pay2.body.status).toBe('Unknown');
    await paylink.setBiller('normal', 0);

    // Missing settlement file must fail with 404 and leave Unknown payments & holds intact
    await paylink.api.post('/admin/reconciliation/runs')
      .auth(paylink.adminToken, { type: 'bearer' })
      .send({ billerId, settlementDate: todayCairo, isFinalSettlement: true })
      .expect(404);
    expect(await paylink.statuses(pay1.body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Unknown']);
    expect(await paylink.statuses(pay2.body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Unknown']);

    // Interim (non-final) run must not block the later final run
    await paylink.api.post('/admin/reconciliation/runs')
      .auth(paylink.adminToken, { type: 'bearer' })
      .send({
        billerId,
        settlementDate: todayCairo,
        settlementCsv: 'externalReference,amount,outcome\n',
        isFinalSettlement: false,
      })
      .expect(201);
    expect(await paylink.statuses(pay1.body.reference)).toEqual(['Initiated', 'FundsHeld', 'SentToBiller', 'Unknown']);

    const settlementCsv = [
      'externalReference,amount,outcome',
      `${pay1.body.reference},${pay1.body.billAmount},Paid`,
    ].join('\n');

    const runRes = await paylink.api.post('/admin/reconciliation/runs')
      .auth(paylink.adminToken, { type: 'bearer' })
      .send({ billerId, settlementDate: todayCairo, settlementCsv, isFinalSettlement: true })
      .expect(201);

    expect(runRes.body.reportDate).toBe(todayCairo);
    expect(await paylink.statuses(pay1.body.reference)).toContain('Completed');
    expect(await paylink.statuses(pay2.body.reference)).toEqual([
      'Initiated', 'FundsHeld', 'SentToBiller', 'Unknown', 'Failed', 'Refunded',
    ]);

    const repeatRes = await paylink.api.post('/admin/reconciliation/runs')
      .auth(paylink.adminToken, { type: 'bearer' })
      .send({ billerId, settlementDate: todayCairo, settlementCsv, isFinalSettlement: true })
      .expect(201);
    expect(repeatRes.body.id).toBe(runRes.body.id);

    const { rows: [counts] } = await paylink.pool.query(
      'SELECT COUNT(*)::int AS count FROM settlement_records WHERE biller_id = $1 AND settlement_date = $2',
      [billerId, todayCairo],
    );
    expect(counts.count).toBe(1);

    const listRes = await paylink.api.get('/admin/reconciliation/reports')
      .auth(paylink.supportToken, { type: 'bearer' })
      .expect(200);
    expect(listRes.body.some((item) => item.id === runRes.body.id)).toBe(true);

    const detailRes = await paylink.api.get(`/admin/reconciliation/reports/${runRes.body.id}`)
      .auth(paylink.supportToken, { type: 'bearer' })
      .expect(200);
    expect(detailRes.body.results.length).toBeGreaterThanOrEqual(2);
  });
});
