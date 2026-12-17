export async function findWallet(client, ownerId) {
  const { rows: [wallet] } = await client.query(`
    SELECT wallets.id, wallets.currency, users.role
    FROM wallets JOIN users ON users.id = wallets.owner_id WHERE owner_id = $1
  `, [ownerId]);
  return wallet;
}

export async function walletBalances(client, walletId) {
  const { rows: [balances] } = await client.query(`
    SELECT COALESCE(SUM(available_delta), 0.00)::text AS available,
           COALESCE(SUM(held_delta), 0.00)::text AS held
    FROM ledger_entries WHERE wallet_id = $1
  `, [walletId]);
  return balances;
}

export async function walletHistory(client, walletId) {
  const { rows } = await client.query(`
    SELECT l.id, l.transaction_reference AS reference, l.movement_type AS type, l.amount::text,
           l.available_delta::text AS "availableDelta", l.held_delta::text AS "heldDelta",
           l.created_at AS "createdAt", COALESCE(t.status, p.status) AS status
    FROM ledger_entries l
    LEFT JOIN payments p ON p.id = l.payment_id
    LEFT JOIN wallet_topups t ON t.id = l.wallet_topup_id
    WHERE l.wallet_id = $1
    UNION ALL
    SELECT id, reference, 'WalletTopUp', amount::text, '0.00', '0.00', created_at, status
    FROM wallet_topups WHERE wallet_id = $1 AND status = 'Rejected'
    ORDER BY "createdAt" DESC, id DESC LIMIT 100
  `, [walletId]);
  return rows;
}

export async function lockPayment(client, paymentId) {
  const { rows: [payment] } = await client.query(`
    SELECT reference, payer_wallet_id AS "walletId", total_amount::text AS amount, status,
           agent_id AS "agentId", commission_amount::text AS commission
    FROM payments WHERE id = $1 FOR UPDATE
  `, [paymentId]);
  return payment;
}

export async function lockWallet(client, walletId) {
  const { rows: [wallet] } = await client.query(`
    SELECT owner_id AS "ownerId" FROM wallets WHERE id = $1 FOR UPDATE
  `, [walletId]);
  return wallet;
}

export async function findMovement(client, key) {
  const { rows: [entry] } = await client.query(`
    SELECT id AS "ledgerEntryId", wallet_id AS "walletId", amount::text
    FROM ledger_entries WHERE operation_key = $1
  `, [key]);
  return entry;
}

export async function appendMovement(client, { walletId, paymentId, topUpId, key, type, amount, available, held, reference }) {
  const { rows: [entry] } = await client.query(`
    INSERT INTO ledger_entries (wallet_id, payment_id, wallet_topup_id, operation_key,
      movement_type, amount, available_delta, held_delta, transaction_reference)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id AS "ledgerEntryId"
  `, [walletId, paymentId, topUpId, key, type, amount, available, held, reference]);
  return entry;
}

export function insertHold(client, { paymentId, walletId, amount }) {
  return client.query(`
    INSERT INTO fund_holds (payment_id, wallet_id, amount, status) VALUES ($1, $2, $3, 'Active')
  `, [paymentId, walletId, amount]);
}

export async function resolveHold(client, { paymentId, walletId, amount }, status) {
  const { rowCount } = await client.query(`
    UPDATE fund_holds SET status = $2, resolved_at = now()
    WHERE payment_id = $1 AND status = 'Active' AND wallet_id = $3 AND amount = $4
  `, [paymentId, status, walletId, amount]);
  return rowCount === 1;
}

export async function saveDeposit(client, { walletId, agentId, reference, amount, method, status }) {
  const { rows: [deposit] } = await client.query(`
    INSERT INTO wallet_topups (wallet_id, confirming_agent_id, reference, amount, method, status, confirmed_at)
    VALUES ($1, $2, $3, $4, $5, $6::varchar, CASE WHEN $6::varchar = 'Confirmed' THEN now() END)
    ON CONFLICT (reference) DO NOTHING
    RETURNING id, reference, amount::text, status
  `, [walletId, agentId, reference, amount, method, status]);
  return deposit;
}

export async function findDeposit(client, reference) {
  const { rows: [deposit] } = await client.query(`
    SELECT id, reference, amount::text, status, method, wallet_id AS "walletId", confirming_agent_id AS "agentId"
    FROM wallet_topups WHERE reference = $1
  `, [reference]);
  return deposit;
}
