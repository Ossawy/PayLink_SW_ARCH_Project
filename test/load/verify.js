import pg from 'pg';

const CHECK_RUN = `
  WITH inquiries AS (
    SELECT id, customer_id FROM bill_inquiries WHERE id = ANY($1::uuid[])
  ), run_payments AS (
    SELECT p.* FROM payments p JOIN inquiries i ON i.id = p.inquiry_id
  ), run_wallets AS (
    SELECT DISTINCT w.id FROM inquiries i JOIN wallets w ON w.owner_id = i.customer_id
  ), movements AS (
    SELECT l.* FROM ledger_entries l JOIN run_wallets w ON w.id = l.wallet_id
  ), captures AS (
    SELECT l.payment_id, COUNT(*) AS count, SUM(l.amount) AS amount, MIN(l.wallet_id::text) AS wallet_id
    FROM ledger_entries l JOIN run_payments p ON p.id = l.payment_id
    WHERE l.movement_type = 'HoldCapture' GROUP BY l.payment_id
  ), balances AS (
    SELECT w.id, COALESCE(SUM(l.available_delta), 0) AS available, COALESCE(SUM(l.held_delta), 0) AS held
    FROM run_wallets w LEFT JOIN movements l ON l.wallet_id = w.id GROUP BY w.id
  ), expected_balances AS (
    SELECT w.id,
      COALESCE((SELECT SUM(t.amount) FROM wallet_topups t WHERE t.wallet_id = w.id AND t.status = 'Confirmed'), 0) AS funded,
      COALESCE((SELECT SUM(p.total_amount) FROM payments p WHERE p.payer_wallet_id = w.id AND p.status = 'Completed'), 0) AS spent,
      COALESCE((SELECT SUM(h.amount) FROM fund_holds h WHERE h.wallet_id = w.id AND h.status = 'Active'), 0) AS held
    FROM run_wallets w
  )
  SELECT
    (SELECT COUNT(*)::int FROM inquiries) AS "checkedInquiries",
    (SELECT COUNT(*)::int FROM balances) AS "checkedWallets",
    (SELECT COUNT(*)::int FROM movements) AS "checkedMovements",
    (SELECT COUNT(*)::int FROM run_payments WHERE status = 'Completed') AS "committedPayments",
    cardinality($1::uuid[]) - (SELECT COUNT(*)::int FROM inquiries) AS "missingInquiries",
    (SELECT COUNT(DISTINCT i.customer_id)::int FROM inquiries i
      WHERE NOT EXISTS (SELECT 1 FROM wallets w WHERE w.owner_id = i.customer_id)) AS "missingWallets",
    (SELECT COUNT(*)::int FROM (
      SELECT inquiry_id FROM run_payments WHERE status = 'Completed' GROUP BY inquiry_id HAVING COUNT(*) > 1
    ) duplicates) AS "duplicateCharges",
    (SELECT COUNT(*)::int FROM run_payments p LEFT JOIN captures c ON c.payment_id = p.id
      WHERE CASE WHEN p.status = 'Completed' THEN
        c.count IS DISTINCT FROM 1 OR c.amount IS DISTINCT FROM p.total_amount
        OR c.wallet_id IS DISTINCT FROM p.payer_wallet_id::text
      ELSE c.count IS NOT NULL END) AS "incorrectCaptures",
    (SELECT COUNT(*)::int FROM balances WHERE available < 0 OR held < 0) AS "negativeBalances",
    (SELECT COUNT(*)::int FROM balances b JOIN expected_balances e USING (id)
      WHERE b.held <> e.held OR b.available <> e.funded - e.spent - e.held) AS "unreconciledWallets",
    (SELECT COUNT(*)::int FROM (
      SELECT l.id FROM movements l
      LEFT JOIN audit_logs a ON a.entity_type = 'LedgerEntry' AND a.entity_reference = l.id::text
      GROUP BY l.id HAVING COUNT(a.id) <> 1 OR COUNT(a.id) FILTER (WHERE btrim(a.reason) <> '') <> 1
    ) mismatches) AS "incorrectAuditRecords"
`;

export function loadDatabaseUrl(rawUrl) {
  if (!rawUrl) return null;
  const url = new URL(rawUrl);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)
      || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
      || url.pathname.length < 2 || url.searchParams.has('host')) {
    throw new Error('Use a named, disposable PostgreSQL database on loopback for PAYLINK_LOAD_DATABASE_URL.');
  }
  return url;
}

export async function verifyPayments(databaseUrl, inquiryIds) {
  const client = new pg.Client({ connectionString: databaseUrl.href, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const { rows: [counts] } = await client.query(CHECK_RUN, [inquiryIds]);
    const { checkedInquiries, checkedWallets, checkedMovements, committedPayments, ...violations } = counts;
    const passed = Object.values(violations).every((count) => count === 0);
    return { passed, checkedInquiries, checkedWallets, checkedMovements, committedPayments, ...violations };
  } finally {
    await client.end();
  }
}
