import { pathToFileURL } from 'node:url';
import { hashPassword } from '../src/shared/auth/password.js';
import { createDatabasePool } from '../src/shared/database/pool.js';
import { TransactionRunner } from '../src/shared/database/transaction-runner.js';

const CATALOG = [
  ['Electricity', 'Fixed', { fee: '2.50' }],
  ['Water', 'Fixed', { fee: '2.50' }],
  ['Mobile Top-up', 'Percentage', { rate: '0.015', minimumFee: '1.00' }],
  ['Internet', 'Tiered', { threshold: '200.00', atOrBelowFee: '2.00', aboveFee: '4.00' }],
];

const SERVICES = [
  ['00000000-0000-4000-8000-000000000801', 'ELECTROCO', 'ElectroCo', 'Electricity', 'meterNumber'],
  ['00000000-0000-4000-8000-000000000802', 'AQUACO', 'AquaCo', 'Water', 'accountNumber'],
  ['00000000-0000-4000-8000-000000000803', 'TOPUPNET', 'TopUpNet', 'Mobile Top-up', 'phoneNumber'],
];

const USERS = [
  ['demo-customer@example.test', 'Customer'],
  ['demo-agent@example.test', 'Agent'],
  ['demo-admin@example.test', 'Administrator'],
  ['demo-support@example.test', 'Support'],
];

async function seedCatalogAndFees(client) {
  for (const [name, strategy, values] of CATALOG) {
    await client.query(`
      INSERT INTO service_categories (name, active) VALUES ($1, TRUE)
      ON CONFLICT (name) DO NOTHING`, [name]);
    await client.query(`
      INSERT INTO fee_rules (category_id, version, strategy_type, configured_values, effective_from)
      SELECT category.id, 'baseline-v1', $2, $3, '1970-01-01T00:00:00Z'
      FROM service_categories AS category
      WHERE category.name = $1
        AND NOT EXISTS (SELECT 1 FROM fee_rules WHERE category_id = category.id)
      ON CONFLICT (category_id, version) DO NOTHING`, [name, strategy, values]);
  }

  for (const [id, code, name, category, field] of SERVICES) {
    await client.query(`
      INSERT INTO billers (code, name, adapter_code, active) VALUES ($1, $2, $1, TRUE)
      ON CONFLICT (code) DO NOTHING`, [code, name]);
    await client.query(`
      INSERT INTO biller_services (id, biller_id, category_id, name, required_input_fields, active)
      SELECT $1, billers.id, service_categories.id, service_categories.name, $4, TRUE
      FROM billers CROSS JOIN service_categories
      WHERE billers.code = $2 AND service_categories.name = $3
      ON CONFLICT DO NOTHING`, [id, code, category, JSON.stringify([field])]);
  }
}

async function seedLimitsAndPromotion(client) {
  for (const [level, dailyLimit] of [['Basic', '5000.00'], ['Verified', '30000.00']]) {
    await client.query(`
      INSERT INTO limit_rules (version, verification_level, daily_limit, minimum_amount, maximum_amount, effective_from)
      SELECT 'baseline-v1', $1::varchar, $2, '5.00', '10000.00', '1970-01-01T00:00:00Z'
      WHERE NOT EXISTS (SELECT 1 FROM limit_rules WHERE verification_level = $1)
      ON CONFLICT (verification_level, version) DO NOTHING`, [level, dailyLimit]);
  }

  // The development fixture shows how to configure a promotion without granting a fee waiver.
  await client.query(`
    INSERT INTO promotions (id, biller_id, start_at, end_at, active)
    SELECT $1, id, '2030-01-01T00:00:00Z', '2030-01-02T00:00:00Z', FALSE
    FROM billers
    WHERE code = $2 AND NOT EXISTS (SELECT 1 FROM promotions WHERE biller_id = billers.id)
    ON CONFLICT (id) DO NOTHING`, ['00000000-0000-4000-8000-000000000804', 'ELECTROCO']);
}

async function seedUsers(client, passwordHash) {
  for (const [identifier, role] of USERS) {
    await client.query(`
      INSERT INTO users (identifier, email, phone_number, password_hash, role, verification_level, manual_blocked)
      VALUES ($1, $1, '+201000000000', $2, $3, 'Basic', FALSE)
      ON CONFLICT (identifier) DO NOTHING`, [identifier, passwordHash, role]);
    await client.query(`
      INSERT INTO wallets (owner_id)
      SELECT id FROM users
      WHERE identifier = $1 AND role = $2 AND role IN ('Customer', 'Agent')
      ON CONFLICT (owner_id) DO NOTHING`, [identifier, role]);
  }
}

export async function seedDevelopmentData(pool, passwordHash) {
  if (typeof passwordHash !== 'string' || !passwordHash.trim()) {
    throw new Error('Provide SEED_PASSWORD_HASH in the agreed authentication format');
  }

  await new TransactionRunner(pool).run(async (client) => {
    await seedCatalogAndFees(client);
    await seedLimitsAndPromotion(client);
    await seedUsers(client, passwordHash);
  });
}

async function seedFromCommandLine() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Development seeding is disabled in production');
  }
  const { DEMO_PASSWORD, SEED_PASSWORD_HASH } = process.env;
  if (!DEMO_PASSWORD && !SEED_PASSWORD_HASH) {
    throw new Error('Set DEMO_PASSWORD to the password that the demo users will log in with');
  }
  const pool = createDatabasePool();
  try {
    await seedDevelopmentData(pool, SEED_PASSWORD_HASH || await hashPassword(DEMO_PASSWORD));
    console.log('PayLink development data is ready.');
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  seedFromCommandLine().catch((error) => {
    console.error(error.code ? `Development seed failed (${error.code}).` : error.message);
    process.exitCode = 1;
  });
}
