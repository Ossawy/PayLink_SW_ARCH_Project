import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { serverUrl, startPayLink } from '../paylink-app.js';

(serverUrl ? describe : describe.skip)('HC-04: simultaneous payments compete for a single balance', () => {
  let paylink;
  beforeAll(async () => { paylink = await startPayLink({ funding: '352.50' }); }, 30_000);
  afterAll(() => paylink?.stop());

  test('one payment completes, one is rejected, and each ledger entry has an audit', async () => {
    const [first, second] = await Promise.all([paylink.inquire(), paylink.inquire()]);
    expect(first.inquiryId).toBeDefined();
    expect(second.inquiryId).toBeDefined();
    const results = await Promise.all([paylink.pay(first.inquiryId), paylink.pay(second.inquiryId)]);
    expect(results.map((response) => response.status)).toEqual([201, 201]);
    expect(results.map(({ body }) => body.status).sort()).toEqual(['Completed', 'Rejected']);
    const declined = results.find(({ body }) => body.status === 'Rejected').body;
    expect(await paylink.statuses(declined.reference)).toEqual(['Initiated', 'Rejected']);
    expect(await paylink.balance()).toEqual(['0.00', '0.00']);
    const { rows: [summary] } = await paylink.pool.query(`
      SELECT count(*)::int AS entries,
        count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM audit_logs
          WHERE entity_type='LedgerEntry' AND entity_reference=ledger_entries.id::text))::int AS unaudited,
        count(*) FILTER (WHERE movement_type='HoldCapture')::int AS captures
      FROM ledger_entries WHERE wallet_id = (SELECT payer_wallet_id FROM payments WHERE reference = $1)
    `, [declined.reference]);
    expect(summary).toEqual({ entries: 3, unaudited: 0, captures: 1 });
  });
});
