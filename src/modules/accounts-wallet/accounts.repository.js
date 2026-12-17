const ACCESS_FIELDS = `id, role, verification_level AS "verificationLevel",
  manual_blocked AS "manualBlocked", blocked_until AS "blockedUntil"`;
const PROFILE_FIELDS = `${ACCESS_FIELDS}, identifier, email, phone_number AS "phoneNumber"`;

export async function insertCustomer(tx, { identifier, passwordHash, email, phoneNumber }) {
  const { rows: [customer] } = await tx.query(`
    INSERT INTO users (identifier, password_hash, role, verification_level, email, phone_number)
    VALUES (lower($1), $2, 'Customer', 'Basic', $3, $4)
    ON CONFLICT (lower(identifier)) DO NOTHING
    RETURNING ${PROFILE_FIELDS}
  `, [identifier, passwordHash, email, phoneNumber]);
  return customer ?? null;
}

export function createEmptyWallet(tx, ownerId) {
  return tx.query("INSERT INTO wallets (owner_id, currency) VALUES ($1, 'EGP')", [ownerId]);
}

export async function findAccount(client, id, lock) {
  // Serialize account updates without blocking foreign-key checks from wallet audit writes.
  const { rows: [account] } = await client.query(
    `SELECT ${ACCESS_FIELDS}, (SELECT id FROM wallets WHERE owner_id = users.id) AS "walletId"
     FROM users WHERE id = $1 ${lock ? 'FOR NO KEY UPDATE' : ''}`, [id],
  );
  return account ?? null;
}

export async function findContact(client, id) {
  const { rows: [contact] } = await client.query(
    'SELECT email, phone_number AS "phoneNumber" FROM users WHERE id = $1', [id],
  );
  return contact ?? null;
}

export async function findProfile(client, id) {
  const { rows: [profile] } = await client.query(`SELECT ${PROFILE_FIELDS} FROM users WHERE id = $1`, [id]);
  return profile ?? null;
}

export async function findLogin(client, identifier) {
  const { rows: [login] } = await client.query(
    'SELECT id, role, password_hash AS "passwordHash" FROM users WHERE lower(identifier) = lower($1)', [identifier],
  );
  return login ?? null;
}

export function verifyCustomer(tx, id) {
  return tx.query("UPDATE users SET verification_level = 'Verified' WHERE id = $1", [id]);
}

export function setManualBlock(tx, id, blocked) {
  return tx.query('UPDATE users SET manual_blocked = $2 WHERE id = $1', [id, blocked]);
}

export function setTemporaryBlock(tx, id, until) {
  return tx.query('UPDATE users SET blocked_until = $2 WHERE id = $1', [id, until]);
}
